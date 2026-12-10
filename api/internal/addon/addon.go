// Package addon is the two thin stores the in-game addon syncs through
// the companion: the character exports it writes after a logout, and
// the inbox of builds chosen on the site that it reads at startup.
package addon

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/jhunthrop/foreversixty/api/internal/auth"
	"github.com/jhunthrop/foreversixty/api/internal/character"
	"github.com/jhunthrop/foreversixty/api/internal/events"
	"github.com/jhunthrop/foreversixty/api/internal/fs1"
	"github.com/jhunthrop/foreversixty/api/internal/guilds"
	"github.com/jhunthrop/foreversixty/api/internal/httpx"
	"github.com/jhunthrop/foreversixty/api/internal/sims"
	"github.com/jhunthrop/foreversixty/api/internal/synclog"
)

// ErrCharacterClaimed is returned by PutExports when a character_key
// already belongs to a different account. Forever merges original
// realms into one ruleset, so two real characters can collide on the
// same region/ruleset/name-slug; the row is not moved, the same way
// auth.LinkCharacter refuses to move a characters row it does not own.
var ErrCharacterClaimed = errors.New("addon: character already claimed by another account")

const (
	// maxBody is the ceiling on an export body.
	maxBody = 1 << 20
	// MaxExportLen bounds one character's export string.
	MaxExportLen = 4096
	// MaxExports is how many characters one sync may carry.
	MaxExports = 200
	// maxRankIndex is a WoW guild's highest real rank index (10 ranks, 0-9).
	maxRankIndex = 9
	// myExportsPerHour is POST /v1/me/exports's per-IP rate limit (spec
	// §4.5: "rate-limited like POST /v1/guilds/{id}/claim/contest" — the
	// same kind of httpx.RateLimitPer wrap, at guilds' contestPerHour
	// magnitude rather than claim's own 30-day account-level gate, since
	// a signed-in paste has no equivalent per-account store to lean on).
	myExportsPerHour = 20
)

// Export is one character's addon export.
type Export struct {
	Name    string `json:"name"`
	Ruleset string `json:"ruleset"`
	Region  string `json:"region"`
	Export  string `json:"export"`
}

// Store reads and writes the addon exports.
type Store struct {
	Pool *pgxpool.Pool
	// Log is used only for warning about a malformed guild= section
	// during a sync (validateGuildName/rank-bound failures) - never for
	// routine operation. Defaults to slog.Default() when nil.
	Log *slog.Logger
}

func (s *Store) logger() *slog.Logger {
	if s.Log != nil {
		return s.Log
	}
	return slog.Default()
}

// PutExports replaces a user's exports for the characters named, and syncs
// each character's guild membership (guild_characters, then the derived
// guild_members row) from its export's guild= section, all in one
// transaction per character so a crash between the export write and the
// guild sync never leaves one without the other.
//
// The ruleset is normalised rather than validated: the addon writes
// whatever the game client gave it, and the companion forwards it
// untouched, so an unrecognised value goes through the API's single
// realm-to-ruleset mapping like any other realm segment would.
func (s *Store) PutExports(ctx context.Context, userID int64, exports []Export) error {
	placed, err := s.placeExports(ctx, userID, exports)
	if err != nil {
		return err
	}
	for _, p := range placed {
		tx, err := s.Pool.Begin(ctx)
		if err != nil {
			return fmt.Errorf("addon: store export %s: begin: %w", p.key, err)
		}
		if err := s.putOneExport(ctx, tx, userID, p.key, p.region, p.ruleset, p.Export); err != nil {
			_ = tx.Rollback(ctx)
			return err
		}
		if err := tx.Commit(ctx); err != nil {
			return fmt.Errorf("addon: store export %s: commit: %w", p.key, err)
		}
	}
	dropped, err := s.dropAliasRows(ctx, userID, placed)
	if dropped > 0 {
		s.logger().Info("addon", "op", "drop_aliases", "user_id", userID, "dropped", dropped)
	}
	return err
}

// dropAliasRows removes the rows an older addon build left behind for a
// two-word character: it saved the first word only ("Booty" beside "Booty
// Twerk"), and the companion posted those records with the rest. For each
// export whose name has a space, the same user's addon_exports and
// characters rows on the same region and ruleset whose name slug is the
// slug of its first word go, when the row's class matches the export's (or
// its export carries no level section, which only the old copies lack) and
// the batch does not carry it itself. Returns how many characters went.
func (s *Store) dropAliasRows(ctx context.Context, userID int64, exports []placedExport) (int, error) {
	inBatch := make(map[string]bool, len(exports))
	for _, e := range exports {
		inBatch[e.key] = true
	}
	dropped := 0
	for _, e := range exports {
		first, _, spaced := strings.Cut(strings.TrimSpace(e.Name), " ")
		if !spaced || first == "" {
			continue
		}
		aliasKey := character.Key(e.region, e.ruleset, first)
		if inBatch[aliasKey] {
			continue
		}
		var aliasExport *string
		var aliasClass *string
		err := s.Pool.QueryRow(ctx,
			`select c.class, x.export
			   from characters c
			   left join addon_exports x on x.character_key = c.key
			  where c.key = $1 and c.user_id = $2`, aliasKey, userID).Scan(&aliasClass, &aliasExport)
		if errors.Is(err, pgx.ErrNoRows) {
			continue
		}
		if err != nil {
			return dropped, fmt.Errorf("addon: read alias %s: %w", aliasKey, err)
		}
		class := ""
		if aliasExport != nil {
			class, _ = ParseFS1Class(*aliasExport)
		}
		if class == "" && aliasClass != nil {
			class = *aliasClass
		}
		want, _ := ParseFS1Class(e.Export.Export)
		hasLevel := aliasExport != nil && strings.Contains("|"+*aliasExport, "|level=")
		if hasLevel && !strings.EqualFold(class, want) {
			continue
		}
		if err := s.deleteCharacter(ctx, userID, aliasKey); err != nil {
			return dropped, err
		}
		dropped++
	}
	return dropped, nil
}

// deleteCharacter removes one of userID's characters and its export in one
// transaction, clearing its guild row the way an unguilded export would.
func (s *Store) deleteCharacter(ctx context.Context, userID int64, key string) error {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("addon: drop alias %s: begin: %w", key, err)
	}
	var guildID *int64
	err = tx.QueryRow(ctx,
		`delete from guild_characters where character_key = $1 and user_id = $2 returning guild_id`,
		key, userID).Scan(&guildID)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		_ = tx.Rollback(ctx)
		return fmt.Errorf("addon: drop alias %s: guild: %w", key, err)
	}
	if _, err := tx.Exec(ctx, `delete from addon_exports where character_key = $1 and user_id = $2`, key, userID); err != nil {
		_ = tx.Rollback(ctx)
		return fmt.Errorf("addon: drop alias %s: export: %w", key, err)
	}
	if _, err := tx.Exec(ctx, `delete from characters where key = $1 and user_id = $2`, key, userID); err != nil {
		_ = tx.Rollback(ctx)
		return fmt.Errorf("addon: drop alias %s: character: %w", key, err)
	}
	if guildID != nil {
		if err := guilds.AfterGuildChange(ctx, tx, *guildID, userID); err != nil {
			_ = tx.Rollback(ctx)
			return err
		}
	}
	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("addon: drop alias %s: commit: %w", key, err)
	}
	return nil
}

// putOneExport writes one character's export row — the same claim-guard
// upsert PutExports always used, now scoped to tx — then syncs its guild
// membership from the export's guild= section (or clears it) in the same
// transaction.
//
// character_key is the table's only key, with no user_id in the conflict
// target, so a plain upsert would let any device silently reassign and
// overwrite a row it does not own the moment two real characters collide
// on the same region/ruleset/name-slug. The WHERE guard only claims a row
// that is unclaimed or already userID's own, and a claim that touches no
// row (RowsAffected() == 0) is refused as ErrCharacterClaimed rather than
// stealing it.
//
// seen_at moves on every accepted upload, because the inbox ack tells the addon when the site
// last received the character; updated_at, captured_at and source move only when the export
// text differs. The companion re-sends every saved character on each sync, and a re-sent save
// is not a newer capture: stamping it now() let an old addon save outrank every later
// Battle.net refresh (bnetimport's newest-captured_at-wins rule).
func (s *Store) putOneExport(ctx context.Context, tx pgx.Tx, userID int64, key, region, ruleset string, e Export) error {
	stale, err := olderSaveOnFile(ctx, tx, userID, key, e.Export)
	if err != nil {
		return err
	}
	if stale {
		s.logger().Info("addon", "op", "stale_export", "key", key)
		return nil
	}
	tag, err := tx.Exec(ctx,
		`insert into addon_exports (character_key, user_id, region, ruleset, name, export, source, captured_at, updated_at, seen_at)
		 values ($1, $2, $3, $4, $5, $6, 'addon', now(), now(), now())
		 on conflict (character_key) do update set
		   user_id = excluded.user_id, export = excluded.export,
		   seen_at = now(),
		   source = case when addon_exports.export is distinct from excluded.export
		                 then 'addon' else addon_exports.source end,
		   captured_at = case when addon_exports.export is distinct from excluded.export
		                      then now() else addon_exports.captured_at end,
		   updated_at = case when addon_exports.export is distinct from excluded.export
		                     then now() else addon_exports.updated_at end
		 where addon_exports.user_id = excluded.user_id`,
		key, userID, region, ruleset, e.Name, e.Export)
	if err != nil {
		return fmt.Errorf("addon: store export %s: %w", key, err)
	}
	if tag.RowsAffected() == 0 {
		return fmt.Errorf("%w: %s", ErrCharacterClaimed, key)
	}
	if err := s.putOneCharacter(ctx, tx, userID, key, region, ruleset, e); err != nil {
		return err
	}
	if err := synclog.Record(ctx, tx, key, synclog.SourceAddon, synclog.OutcomeOK); err != nil {
		return err
	}
	if err := s.syncGuild(ctx, tx, userID, key, region, ruleset, e.Export); err != nil {
		return err
	}
	s.recordDrops(ctx, tx, userID, key, e.Export)
	return nil
}

// recordDrops stores the export's drops= section for the character's guild (guilds.RecordExportDrops)
// inside a savepoint: a drop the store refuses is logged and leaves the export and its guild sync
// standing, since a bad loot record must never cost a player their upload.
func (s *Store) recordDrops(ctx context.Context, tx pgx.Tx, userID int64, key, export string) {
	sp, err := tx.Begin(ctx)
	if err != nil {
		s.logger().Warn("addon", "op", "record_drops", "character_key", key, "err", err.Error())
		return
	}
	if err := guilds.RecordExportDrops(ctx, sp, userID, key, export, time.Now()); err != nil {
		_ = sp.Rollback(ctx)
		s.logger().Warn("addon", "op", "record_drops", "character_key", key, "err", err.Error())
		return
	}
	if err := sp.Commit(ctx); err != nil {
		s.logger().Warn("addon", "op", "record_drops", "character_key", key, "err", err.Error())
	}
}

// putOneCharacter upserts characters (spec §4.5): the same ownership
// guard as auth.Store.LinkCharacter and the Battle.net import's own
// write — never steal a key from another account. class is read from
// the export's head (ParseFS1Class); when the head carries none, the
// column is left as it was (coalesce), the same "silently degrade,
// never clobber good data with unknown" rule the Battle.net import's
// richer write follows for its own optional fields. This is what makes
// GET /v1/me list a companion (or signed-in paste) user's characters.
func (s *Store) putOneCharacter(ctx context.Context, tx pgx.Tx, userID int64, key, region, ruleset string, e Export) error {
	class, _ := ParseFS1Class(e.Export)
	tag, err := tx.Exec(ctx,
		`insert into characters (key, region, ruleset, name, class, user_id, source, refreshed_at)
		 values ($1, $2, $3, $4, nullif($5, ''), $6, 'export', now())
		 on conflict (key) do update set
		   name = excluded.name, class = coalesce(nullif($5, ''), characters.class),
		   user_id = excluded.user_id,
		   -- A row Battle.net imported stays 'bnet' so the nightly refresh
		   -- keeps re-checking its guild; an export only claims the
		   -- source when nothing stronger holds it.
		   source = case when characters.source = 'bnet' then 'bnet' else 'export' end,
		   refreshed_at = now()
		 where characters.user_id is null or characters.user_id = excluded.user_id`,
		key, region, ruleset, e.Name, class, userID)
	if err != nil {
		return fmt.Errorf("addon: store character %s: %w", key, err)
	}
	if tag.RowsAffected() == 0 {
		// characters and addon_exports are independently owned rows; the
		// addon_exports write above can succeed for userID while a
		// different account already owns this key's characters row (a
		// Battle.net import, or another device). Never steal it.
		return fmt.Errorf("%w: %s", ErrCharacterClaimed, key)
	}
	return nil
}

// syncGuild reads the export's guild= section (if any) and makes
// guild_characters agree with it: a named guild gets an upserted row (a
// transfer removes the old guild's row first, so the table-wide unique
// index on character_key is never violated), an unguilded export removes
// whatever row existed. Either way, every account the change touches gets
// RecomputeMembership and a lost-claim check, in the same transaction as
// the character write above — this is the one place the API ever parses
// an export's contents.
func (s *Store) syncGuild(ctx context.Context, tx pgx.Tx, userID int64, key, region, ruleset, export string) error {
	var prevGuildID *int64
	var prevUserID int64
	err := tx.QueryRow(ctx,
		`select guild_id, user_id from guild_characters where character_key = $1`, key).
		Scan(&prevGuildID, &prevUserID)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return fmt.Errorf("addon: read previous guild for %s: %w", key, err)
	}

	name, rankIndex, ok := ParseFS1Guild(export)
	if ok {
		var validName bool
		name, validName = validateGuildName(name)
		if !validName || rankIndex < 0 || rankIndex > maxRankIndex {
			s.logger().Warn("addon", "op", "guild_sync", "character_key", key,
				"reason", "invalid guild= section: bad name or rank index outside 0-9")
			ok = false
		}
	}
	if !ok {
		if prevGuildID == nil {
			return nil
		}
		if _, err := tx.Exec(ctx, `delete from guild_characters where character_key = $1`, key); err != nil {
			return fmt.Errorf("addon: clear guild for %s: %w", key, err)
		}
		return guilds.AfterGuildChange(ctx, tx, *prevGuildID, prevUserID)
	}

	guildID, officerMax, err := guilds.ResolveGuild(ctx, tx, region, ruleset, name)
	if err != nil {
		return err
	}
	rank := guilds.DeriveRank(rankIndex, officerMax)

	if prevGuildID != nil && *prevGuildID != guildID {
		// A transfer touches two guilds; lock both, in a fixed
		// ascending order, before any mutation on either - two
		// concurrent opposite-direction transfers between the same
		// pair of guilds would otherwise each lock their own "new"
		// guild first and then deadlock waiting for the other's "old"
		// guild (E, 2026-09-21 second security review response).
		if err := guilds.LockGuilds(ctx, tx, guildID, *prevGuildID); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx,
			`delete from guild_characters where character_key = $1 and guild_id = $2`, key, *prevGuildID); err != nil {
			return fmt.Errorf("addon: clear previous guild for %s: %w", key, err)
		}
	}

	// Reverify: false — a re-sync of the same character in the same
	// guild keeps whatever verification it already earned (including a
	// 'bnet' row this export must not downgrade, spec §4.3). Only a
	// transfer starts a fresh, unverified row.
	if err := guilds.UpsertCharacterMembership(ctx, tx, guilds.MembershipRow{
		GuildID: guildID, CharacterKey: key, UserID: userID,
		RankIndex: rankIndex, Rank: rank, Source: "export", Reverify: false,
	}); err != nil {
		return fmt.Errorf("addon: sync guild membership for %s: %w", key, err)
	}
	// An account that joined this guild by invite is already verified: its character carries
	// that verification instead of waiting for an officer.
	if err := guilds.AdoptInviteVerification(ctx, tx, guildID, userID); err != nil {
		return err
	}

	if rank == "leader" {
		if err := guilds.AutoConfirmClaimIfPending(ctx, tx, guildID, userID); err != nil {
			return err
		}
	}
	if err := guilds.AfterGuildChange(ctx, tx, guildID, userID); err != nil {
		return err
	}
	if prevGuildID != nil && *prevGuildID != guildID {
		return guilds.AfterGuildChange(ctx, tx, *prevGuildID, prevUserID)
	}
	return nil
}

// Exports lists a user's stored exports, newest first.
func (s *Store) Exports(ctx context.Context, userID int64) ([]Export, error) {
	rows, err := s.Pool.Query(ctx,
		`select name, ruleset, region, export from addon_exports
		 where user_id = $1 order by updated_at desc`, userID)
	if err != nil {
		return nil, fmt.Errorf("addon: list exports: %w", err)
	}
	defer rows.Close()
	out := []Export{}
	for rows.Next() {
		var e Export
		if err := rows.Scan(&e.Name, &e.Ruleset, &e.Region, &e.Export); err != nil {
			return nil, fmt.Errorf("addon: list exports: %w", err)
		}
		out = append(out, e)
	}
	return out, rows.Err()
}

// Service serves the addon routes.
type Service struct {
	Store *Store
	// Accounts answers POST /v1/me/exports's response body. Nil is safe
	// (the response carries an empty characters list) for a test
	// harness that does not exercise it.
	Accounts CharacterReader
	// Guilds and Sims produce the Wave C typed inbox messages
	// (messages.go): guild state per character, and the account's
	// upgrade/weights messages from its saved sims. Either or both nil
	// is safe: the inbox still answers with whatever messages the ones
	// that are wired can produce, never an error ("degrade, don't fail
	// the sync").
	Guilds GuildSource
	Sims   SimSource
	// Assignments produces the raid_assignment messages (raid_assignments.go): each
	// character's own slots in its next raid. Nil sends none.
	Assignments AssignmentSource
	// RaidAnswers produces the raid_signup messages and applies the outbox's raid_answer
	// entries (raid_answers.go). Nil sends none and defers every answer.
	RaidAnswers RaidAnswerSource
	// RaidRosters produces the raid_roster messages (raid_roster.go): each open raid's sign-ups,
	// with the names for an officer. Nil sends none.
	RaidRosters RaidRosterSource
	// OwnScores produces the own_score messages (own_score.go): each of the account's
	// characters' own Forever Score. Nil sends none.
	OwnScores OwnScoreSource
	// Support produces the support_thanks and support_roster messages (support_messages.go).
	// Nil sends none.
	Support SupportSource
	// OptOutCodes removes from the character directory each guildmate whose public guild note
	// carries their "Remove my character" code (directory.OptOuts); nil ignores the codes.
	OptOutCodes OptOutCodeVerifier
	// SimRequests turns an outbox's sim_request into a server run.
	// sims.Service satisfies it. Nil answers every request
	// "unavailable"; the export it rode in with is still stored.
	SimRequests SimRequester
	// ImportSims queues the auto-sim of each synced character whose gear changed
	// (sims.Service; it dedupes per gear itself); nil queues none.
	ImportSims ImportSimmer
	// Events publishes character.linked and band.entered after a sync; nil publishes nothing.
	Events events.Publisher
	// PublicBaseURL is the site origin the notifications link to.
	PublicBaseURL string
	Log           *slog.Logger
}

// SimRequester is enough of sims.Service to start the run an in-game
// sim request asks for, for one of the caller's own characters.
type SimRequester interface {
	RequestFromAddon(ctx context.Context, userID int64, characterKey string, req sims.AddonSimRequest) (string, error)
}

// Mount registers the addon routes. The companion reads and writes with
// its device token; a signed-in paste stores its own exports with a
// session.
func Mount(mux *http.ServeMux, s *Service, trustedProxyHops int) {
	mux.HandleFunc("POST /v1/addon/exports", auth.RequireDevice(s.putExports))
	mux.HandleFunc("GET /v1/addon/inbox", auth.RequireDevice(s.inbox))
	myExports := httpx.RateLimitPer(myExportsPerHour, time.Hour, trustedProxyHops)
	mux.Handle("POST /v1/me/exports", myExports(auth.RequireSession(s.putMyExports)))
}

func (s *Service) logger() *slog.Logger {
	if s.Log != nil {
		return s.Log
	}
	return slog.Default()
}

func (s *Service) fail(w http.ResponseWriter, r *http.Request, op string, err error, message string) {
	s.logger().Error("addon", "id", httpx.RequestIDFrom(r.Context()), "op", op, "err", err)
	httpx.WriteError(w, r, http.StatusInternalServerError, "internal", message, nil)
}

// ExportsInput is the body of POST /v1/addon/exports: the per-character
// exports the companion has always sent, the addon's outbox
// (docs/contracts/addon-v2.md, contract 4), or both. Outbox stays raw
// until its format is read: an outbox of a format this API does not know
// is ignored whole, never half-read.
type ExportsInput struct {
	Characters []Export        `json:"characters"`
	Outbox     json.RawMessage `json:"outbox,omitempty"`
}

// validExports reports whether exports is a well-formed batch (between
// one and MaxExports entries, each with a name, an export of at most
// MaxExportLen, a valid region, and a name whose slug is a valid
// character key), writing the first violation to w. Shared by
// putExports and putMyExports so the two request bodies (device sync
// and the signed-in paste, spec §4.5) are validated identically.
func validExports(w http.ResponseWriter, r *http.Request, exports []Export) bool {
	if len(exports) == 0 || len(exports) > MaxExports {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "that is not a sync",
			map[string]string{"characters": "between one and 200 characters"})
		return false
	}
	for _, c := range exports {
		if c.Name == "" || len(c.Export) == 0 || len(c.Export) > MaxExportLen {
			httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "that export cannot be stored",
				map[string]string{"characters": "each needs a name and an export of at most 4096 characters"})
			return false
		}
		if !character.ValidRegion(c.Region) {
			httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "that character cannot be stored",
				map[string]string{"characters": "region must be one of us, eu, kr, tw, cn"})
			return false
		}
		// The name becomes the key's slug and, through the inbox, a
		// Lua string; the same rule ValidKey applies on the way back
		// out is applied on the way in.
		if !character.ValidSlug(character.Slug(c.Name)) {
			httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "that character cannot be stored",
				map[string]string{"characters": "name must be letters, digits, spaces and hyphens"})
			return false
		}
		// A beta or pre-launch export is refused whole, never dropped quietly:
		// a 400 on "characters" is logged by the companion and not sent again,
		// and the paste box shows the message as it stands.
		if problem := preLiveProblem(c.Name, c.Export); problem != "" {
			httpx.WriteError(w, r, http.StatusBadRequest, CodePreLiveExport, problem,
				map[string]string{"characters": "client build must be " + MinLiveBuild + " or newer"})
			return false
		}
	}
	return true
}

// CodePreLiveExport is the error code of an export made before launch.
const CodePreLiveExport = "pre_live_export"

// ExportsResult is the body POST /v1/addon/exports answers with.
type ExportsResult struct {
	// Stored counts the exports written: every character in the list,
	// plus the outbox's own export when it was stored for a character
	// the list did not already carry.
	Stored int           `json:"stored"`
	Outbox *OutboxResult `json:"outbox,omitempty"`
}

func (s *Service) putExports(w http.ResponseWriter, r *http.Request) {
	var in ExportsInput
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBody)).Decode(&in); err != nil {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid",
			"body must be JSON with a characters list", nil)
		return
	}
	hasOutbox := len(in.Outbox) > 0 && string(in.Outbox) != "null"
	// An outbox may arrive alone; without one the list is the sync and
	// must hold at least one character, as it always has.
	if (len(in.Characters) > 0 || !hasOutbox) && !validExports(w, r, in.Characters) {
		return
	}
	var outbox *Outbox
	if hasOutbox {
		var ok bool
		if outbox, ok = readOutbox(w, r, in.Outbox); !ok {
			return
		}
	}
	userID := auth.ActorFrom(r.Context()).UserID
	out := ExportsResult{Stored: len(in.Characters)}
	notifier := s.beforeSync(r.Context(), userID, in.Characters)
	err := s.Store.PutExports(r.Context(), userID, in.Characters)
	if err == nil {
		s.afterSync(r.Context(), notifier, in.Characters)
		s.simImports(r.Context(), userID, in.Characters)
	}
	if err == nil && hasOutbox {
		var key string
		out.Outbox, key, err = s.applyOutbox(r.Context(), userID, outbox)
		if key != "" && !listNames(in.Characters, key) {
			out.Stored++
		}
	}
	if err != nil {
		if errors.Is(err, ErrCharacterClaimed) {
			httpx.WriteError(w, r, http.StatusConflict, "conflict",
				"one of those characters is already synced from a different account",
				map[string]string{"characters": "already claimed by another account"})
			return
		}
		s.fail(w, r, "exports", err, "could not store those exports just now")
		return
	}
	httpx.WriteOK(w, r, http.StatusOK, out)
}

// listNames reports whether one of the list's exports is stored under key.
func listNames(exports []Export, key string) bool {
	for _, e := range exports {
		if character.Key(e.Region, character.RulesetFromRealm(e.Ruleset, ""), e.Name) == key {
			return true
		}
	}
	return false
}

// MyExportsInput is the body of POST /v1/me/exports (spec §4.5): the
// addon-less way to reach the same characters rows the companion writes.
type MyExportsInput struct {
	Exports []Export `json:"exports"`
}

// CharacterReader answers the /v1/me character objects for a set of
// keys. auth.Store satisfies it; kept narrow so this package need not
// depend on auth's whole Store surface and a test can stub it.
type CharacterReader interface {
	CharactersByKeys(ctx context.Context, keys []string) ([]auth.Character, error)
}

func (s *Service) putMyExports(w http.ResponseWriter, r *http.Request) {
	var in MyExportsInput
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBody)).Decode(&in); err != nil {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid",
			"body must be JSON with an exports list", nil)
		return
	}
	if !validExports(w, r, in.Exports) {
		return
	}
	userID := auth.ActorFrom(r.Context()).UserID
	notifier := s.beforeSync(r.Context(), userID, in.Exports)
	if err := s.Store.PutExports(r.Context(), userID, in.Exports); err != nil {
		if errors.Is(err, ErrCharacterClaimed) {
			httpx.WriteError(w, r, http.StatusConflict, "conflict",
				"one of those characters is already synced from a different account",
				map[string]string{"exports": "already claimed by another account"})
			return
		}
		s.fail(w, r, "my_exports", err, "could not store those exports just now")
		return
	}
	s.afterSync(r.Context(), notifier, in.Exports)
	chars, err := s.writtenCharacters(r.Context(), in.Exports)
	if err != nil {
		s.fail(w, r, "my_exports", err, "could not store those exports just now")
		return
	}
	httpx.WriteOK(w, r, http.StatusOK, map[string]any{"characters": chars})
}

// writtenCharacters reads back the /v1/me character objects for exactly
// the keys putMyExports just wrote. A nil Accounts (a test harness that
// does not wire one) answers an empty list rather than failing the
// request — the write already succeeded.
func (s *Service) writtenCharacters(ctx context.Context, exports []Export) ([]auth.Character, error) {
	if s.Accounts == nil {
		return []auth.Character{}, nil
	}
	keys := make([]string, len(exports))
	for i, e := range exports {
		keys[i] = character.Key(e.Region, character.RulesetFromRealm(e.Ruleset, ""), e.Name)
	}
	return s.Accounts.CharactersByKeys(ctx, keys)
}

func (s *Service) inbox(w http.ResponseWriter, r *http.Request) {
	userID := auth.ActorFrom(r.Context()).UserID
	now := time.Now().UTC()
	messages := s.messages(r.Context(), userID, now)
	if messages == nil {
		messages = []MessageEntry{}
	}
	httpx.WriteOK(w, r, http.StatusOK, InboxResponse{
		Format: InboxFormat, GeneratedAt: now.Format(time.RFC3339), Messages: messages,
	})
}

// olderSaveOnFile reports whether export is an old save of a character whose row on file is
// already at a higher level: characters never lose levels, so a lower-level export is a stale
// SavedVariables (an old install, an old client build) and must not replace a newer build.
// Rows owned by another account, or either side without a level, never count as stale.
func olderSaveOnFile(ctx context.Context, tx pgx.Tx, userID int64, key, export string) (bool, error) {
	var onFile string
	err := tx.QueryRow(ctx,
		`select export from addon_exports where character_key = $1 and user_id = $2`, key, userID).Scan(&onFile)
	if errors.Is(err, pgx.ErrNoRows) {
		return false, nil
	}
	if err != nil {
		return false, fmt.Errorf("addon: read export on file %s: %w", key, err)
	}
	incoming, okIn := fs1.Decode(export)
	stored, okOn := fs1.Decode(onFile)
	if !okIn || !okOn || !incoming.HasLevel || !stored.HasLevel {
		return false, nil
	}
	return incoming.Level < stored.Level, nil
}

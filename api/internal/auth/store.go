package auth

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/jhunthrop/foreversixty/api/internal/character"
	"github.com/jhunthrop/foreversixty/api/internal/synclog"
	"github.com/jhunthrop/foreversixty/api/internal/trees"
	"github.com/jhunthrop/foreversixty/sim/specs"
)

// ErrNotFound is returned when a row that must exist does not: an unknown
// session, an expired or spent token, a revoked device.
var ErrNotFound = errors.New("auth: not found")

// ErrInvalidCharacter is returned when a Character's Key does not match
// its own Region, Ruleset and Name under the character package's key
// rules, or names a region or ruleset outside the contract.
var ErrInvalidCharacter = errors.New("auth: invalid character")

// ErrCharacterClaimed is returned when LinkCharacter is asked to move a
// character to an account that does not already own it, away from an
// account that does.
var ErrCharacterClaimed = errors.New("auth: character already claimed by another account")

// SessionTTL is how long a browser session lasts, as the contract sets it.
const SessionTTL = 30 * 24 * time.Hour

// LoginTokenTTL is how long an email magic link stays clickable, as the
// contract sets it.
const LoginTokenTTL = 20 * time.Minute

// PairingCodeTTL is how long a device pairing code stays claimable, as
// the contract sets it.
const PairingCodeTTL = 10 * time.Minute

// User is an account. Battletag and Email are pointers because the
// columns are nullable and the site distinguishes "no battletag" from
// an empty one: an account signed in by email has no battletag at all.
type User struct {
	ID        int64   `json:"id"`
	BnetSub   string  `json:"-"`
	Battletag *string `json:"battletag"`
	Email     *string `json:"email"`
	Role      string  `json:"role"`
	Anonymize bool    `json:"anonymize"`
	// BnetImportedAt is when the account was last updated from Battle.net (a sign-in
	// import, a visit refresh or a background refresh of any of its characters), nil
	// when it never was. Not serialized directly: Me's own top-level bnet_imported_at
	// field carries it (spec §6).
	BnetImportedAt *time.Time `json:"-"`
	// BnetSyncedAt is when the last account-wide Battle.net sync started (migration
	// 0081): the visit refresh's stale check reads it. Never serialized.
	BnetSyncedAt *time.Time `json:"-"`
	// MainCharacterKey is the account's chosen main, nil until chosen. Not
	// serialized directly: Me carries it as main_character_key.
	MainCharacterKey *string `json:"-"`
	// BnetImportState and BnetImportStateAt are the last tracked Battle.net import's state
	// and when it was recorded, nil until one is. Me carries them as bnet_import.
	BnetImportState   *string    `json:"-"`
	BnetImportStateAt *time.Time `json:"-"`
	// BnetImportUnresolved is how many characters the last tracked import could not key,
	// nil when none (or never tracked). Me carries it as bnet_import.unresolved.
	BnetImportUnresolved *int `json:"-"`
}

// PublicName is what strangers may be told an account is called: the
// battletag, or a stable pseudonym derived from the id.
//
// It is never the email address. A report's owner is published in the
// report body and in the Open Graph tags of an unauthenticated report
// page, and an account created by magic link has no battletag at all,
// so anything that falls back to the email publishes it. There is
// deliberately no method here that would return it.
//
// An account that has asked to be anonymous reads as the pseudonym
// even when it has a battletag: this is the one read path the
// anonymize flag governs. See the PATCH /v1/me description in
// openapi.yaml for the flag's exact scope.
func (u User) PublicName() string {
	if !u.Anonymize && u.Battletag != nil && *u.Battletag != "" {
		return *u.Battletag
	}
	return fmt.Sprintf("user-%d", u.ID)
}

// Session is a signed-in browser.
type Session struct {
	ID        string
	UserID    int64
	Method    string
	ExpiresAt time.Time
}

// Device is one install holding a device token: a paired companion or a signed-in app.
type Device struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	Platform string `json:"platform"`
	// Kind is DeviceKindCompanion or DeviceKindApp.
	Kind       string     `json:"kind"`
	CreatedAt  time.Time  `json:"created_at"`
	LastSeenAt *time.Time `json:"last_seen_at,omitempty"`
	// Addons is what a companion last found in Interface/AddOns (PUT /v1/devices/self/addons):
	// nil (omitted) until it has reported, empty when it found none.
	Addons *[]DeviceAddon `json:"addons,omitempty"`
	UserID int64          `json:"-"`
}

// Character is a character linked to an account, or seen in a report.
type Character struct {
	Key     string `json:"key"`
	Region  string `json:"region"`
	Ruleset string `json:"ruleset"`
	Name    string `json:"name"`
	Class   string `json:"class,omitempty"`
	// Realm, Level and Faction are what Blizzard's profile API adds
	// (spec §6); omitted when unknown (an export-sourced character that
	// has never been through the Battle.net import).
	Realm   string `json:"realm,omitempty"`
	Level   *int   `json:"level,omitempty"`
	Faction string `json:"faction,omitempty"`
	// Race and Gender come from the Battle.net account-profile capture
	// (spec §B/C); omitted when the character has never been through
	// the Battle.net import.
	Race   string `json:"race,omitempty"`
	Gender string `json:"gender,omitempty"`
	// ItemLevel is the character's equipped item level from the last
	// Battle.net profile capture; omitted when unknown.
	ItemLevel *int `json:"item_level,omitempty"`
	// AvatarURL and RenderURL are Blizzard's own render-CDN images for
	// this character (spec .superpowers/account-visual-brief.md §A4),
	// omitted when the Battle.net import has not captured them.
	AvatarURL *string `json:"avatar_url,omitempty"`
	RenderURL *string `json:"render_url,omitempty"`
	// Source is which path most recently wrote this row: "export" or
	// "bnet".
	Source string `json:"source"`
	// Build is which path most recently produced a simmable build for this character, and
	// when (spec docs/superpowers/specs/2026-09-22-battlenet-first-design.md §2.5, §5),
	// omitted when the character has none (§2.5: "so the account page and the simulator's
	// landing know which characters are simmable without one request per character").
	Build *CharacterBuild `json:"build,omitempty"`
	// Guild is this character's current guild membership, omitted when
	// it has none.
	Guild *CharacterGuild `json:"guild,omitempty"`
	// Spec is the character's primary talent tree, named from Build's decoded talent
	// split (buildFieldsFromExport): the tree with strictly the most points. Omitted
	// when Build is nil, when its export does not decode, when the split ties between
	// two or more trees, or when no points are spent at all — "not known yet" to the
	// web, same as an absent Build.
	Spec string `json:"spec,omitempty"`
	// Playstyle and PlaystyleSource are the character's resolved playstyle (design/specs/
	// 2026-12-07-survival-playstyles.md section 9.4): the stored choice when its style is
	// available, else the style a Detect rule infers from the talents, else the spec's
	// default; source is "saved", "inferred" or "default". Omitted for a spec without styles
	// and whenever Spec is unknown.
	Playstyle       *string `json:"playstyle,omitempty"`
	PlaystyleSource string  `json:"playstyle_source,omitempty"`
	// storedPlaystyle is the characters.playstyle column (migration 0121), null when the
	// player has not chosen; styledSpec is the catalogue row Playstyle was resolved against.
	storedPlaystyle *string
	styledSpec      string
}

// CharacterBuild is a character's addon_exports row, as GET /v1/me exposes it.
type CharacterBuild struct {
	Source     string    `json:"source"`
	CapturedAt time.Time `json:"captured_at"`
	// Gear, Talents, Level and DataBuild come from decoding this row's export string
	// (fs1.Decode) — the facts the account page needs to compute upgrades and a point
	// split without the web ever parsing an addon export itself. Each is omitted,
	// independently, whenever the export does not decode at all or simply carries
	// nothing for that one field (an addon or Battle.net build older than this
	// contract, or one with no level=/who= section) — buildFieldsFromExport never
	// fabricates a value Decode did not actually read.
	Gear      map[string]int `json:"gear,omitempty"`
	Talents   *BuildTalents  `json:"talents,omitempty"`
	Level     *int           `json:"level,omitempty"`
	DataBuild string         `json:"data_build,omitempty"`
	// MedianSyncGapSec is the median gap in seconds between this character's successive
	// syncs (addon export or Battle.net import or refresh), read from the sync history;
	// null with fewer than three on record. SyncError is the machine code of the last
	// failed Battle.net refresh (synclog.OutcomeRefreshFailed); null when the last refresh
	// succeeded or none has run. Both are always in the JSON, null when unknown.
	MedianSyncGapSec *int    `json:"median_sync_gap_sec"`
	SyncError        *string `json:"sync_error"`
}

// BuildTalents is a character's decoded talent split: Trees' per-tree rank string
// exactly as the export carries it, Points its digit-sum total, both in tree order.
type BuildTalents struct {
	Trees  []string `json:"trees"`
	Points []int    `json:"points"`
}

// CharacterGuild is a character's guild_characters row, as GET /v1/me
// exposes it (spec §6).
type CharacterGuild struct {
	ID        int64  `json:"id"`
	Name      string `json:"name"`
	Rank      string `json:"rank"`
	RankIndex *int   `json:"rank_index,omitempty"`
	Verified  bool   `json:"verified"`
	// Attendance is the character's raid attendance, present only once its guild counts raids.
	Attendance *Attendance `json:"attendance,omitempty"`
}

// Attendance is raids attended over raids counted, as the guild centre states it.
type Attendance struct {
	Present int `json:"present"`
	Nights  int `json:"nights"`
}

// Guild is a guild the user belongs to.
type Guild struct {
	ID       int64  `json:"id"`
	Region   string `json:"region"`
	Ruleset  string `json:"ruleset"`
	Name     string `json:"name"`
	Rank     string `json:"rank,omitempty"`
	Consent  string `json:"consent,omitempty"`
	Verified bool   `json:"verified"`
	// VerifiedCount is the live count of distinct verified accounts in the guild, leader included.
	VerifiedCount int `json:"verified_count"`

	// Can lists what this account may do in the guild, the words guilds.Capabilities defines
	// ("approve", "remove", "settings", "award", "billing", "release"); empty for a plain member.
	// The page draws a control exactly when its word is here, never from the rank.
	Can []string `json:"can"`
	// The fields below are GuildStanding's facts (guild_standing.go), filled by attachStanding.
	// They stay zero when no Standing source is wired, the older shape.
	RulesetLabel string           `json:"ruleset_label,omitempty"`
	Slug         string           `json:"slug,omitempty"`
	CrestURL     *string          `json:"crest_url"`
	Faction      *string          `json:"faction"`
	RosterCount  *int             `json:"roster_count"`
	Claim        *GuildClaimView  `json:"claim"`
	Verify       *GuildVerifyView `json:"verify"`
}

// Store is every account read and write. One type rather than one per
// table: they are all small, they all belong to sign-in, and the handlers
// take them as one dependency.
type Store struct {
	Pool *pgxpool.Pool
	// Trees is the loaded client build data buildFieldsFromExport uses to turn a
	// decoded export's race and class slugs into Character's Race/Faction/Spec
	// fields. Nil is safe (every character simply keeps whatever Battle.net already
	// set, and never gets a Spec) for a test harness or a deployment that has not
	// wired it up.
	Trees *trees.Data
	// Log is used only for the debug line buildFieldsFromExport writes when a stored
	// export fails to decode at all — never for routine operation. Defaults to
	// slog.Default() when nil.
	Log *slog.Logger
	// AppTokenIdle and AppTokenMaxAge are when an app device's token lapses (config
	// APP_TOKEN_IDLE_DAYS and APP_TOKEN_MAX_AGE_DAYS). Zero means the defaults in
	// app_auth_store.go. Companion tokens never lapse.
	AppTokenIdle   time.Duration
	AppTokenMaxAge time.Duration
	// Specs is the spec catalogue playstyles resolve against; nil is the generated one
	// (sim/specs.ByKey). A test swaps in a catalogue with a style switched on.
	Specs map[string]specs.Spec
}

// catalogue is Specs, else the generated spec catalogue.
func (s *Store) catalogue() map[string]specs.Spec {
	if s.Specs != nil {
		return s.Specs
	}
	return specs.ByKey
}

func (s *Store) logger() *slog.Logger {
	if s.Log != nil {
		return s.Log
	}
	return slog.Default()
}

const userColumns = `id, coalesce(bnet_sub, ''), battletag, email, role, anonymize, bnet_imported_at, main_character_key,
	bnet_import_state, bnet_import_state_at, bnet_synced_at, bnet_import_unresolved`

func scanUser(row pgx.Row) (User, error) {
	var u User
	if err := row.Scan(&u.ID, &u.BnetSub, &u.Battletag, &u.Email, &u.Role, &u.Anonymize, &u.BnetImportedAt, &u.MainCharacterKey,
		&u.BnetImportState, &u.BnetImportStateAt, &u.BnetSyncedAt, &u.BnetImportUnresolved); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return User{}, ErrNotFound
		}
		return User{}, fmt.Errorf("auth: read user: %w", err)
	}
	return u, nil
}

// UpsertBnetUser finds or creates the account for a Battle.net subject,
// refreshing the battletag, which the player can change at any time.
func (s *Store) UpsertBnetUser(ctx context.Context, sub, battletag string) (User, error) {
	return scanUser(s.Pool.QueryRow(ctx,
		`insert into users (bnet_sub, battletag) values ($1, $2)
		 on conflict (bnet_sub) do update set battletag = excluded.battletag
		 returning `+userColumns, sub, battletag))
}

// UpsertEmailUser finds or creates the account for an email address.
func (s *Store) UpsertEmailUser(ctx context.Context, email string) (User, error) {
	return scanUser(s.Pool.QueryRow(ctx,
		`insert into users (email) values ($1)
		 on conflict (email) do update set email = excluded.email
		 returning `+userColumns, email))
}

// SetAnonymize turns the read-time pseudonym on or off for an account,
// and returns the account as it now stands.
func (s *Store) SetAnonymize(ctx context.Context, id int64, anonymize bool) (User, error) {
	return scanUser(s.Pool.QueryRow(ctx,
		`update users set anonymize = $2 where id = $1 returning `+userColumns, id, anonymize))
}

// ErrNotYourCharacter is SetMainCharacter's answer to a key the account
// does not own: a main is chosen from the account's own list only.
var ErrNotYourCharacter = errors.New("auth: not one of this account's characters")

// SetMainCharacter records the account's main. The key must be one of
// the account's own characters; every other character is an alt by
// definition, so nothing else is stored.
func (s *Store) SetMainCharacter(ctx context.Context, id int64, key string) (User, error) {
	var owned bool
	if err := s.Pool.QueryRow(ctx,
		`select exists (select 1 from characters where key = $1 and user_id = $2)`, key, id).Scan(&owned); err != nil {
		return User{}, fmt.Errorf("auth: check character ownership: %w", err)
	}
	if !owned {
		return User{}, ErrNotYourCharacter
	}
	return scanUser(s.Pool.QueryRow(ctx,
		`update users set main_character_key = $2 where id = $1 returning `+userColumns, id, key))
}

// ForgetBnetToken drops the account's sealed Battle.net access token (migration 0081), on
// sign-out. Deleting the users row takes the token with it.
func (s *Store) ForgetBnetToken(ctx context.Context, id int64) error {
	if _, err := s.Pool.Exec(ctx,
		`update users set bnet_token_box = null, bnet_token_expires_at = null where id = $1 and bnet_token_box is not null`,
		id); err != nil {
		return fmt.Errorf("auth: forget battle.net token: %w", err)
	}
	return nil
}

// User reads one account.
func (s *Store) User(ctx context.Context, id int64) (User, error) {
	return scanUser(s.Pool.QueryRow(ctx, `select `+userColumns+` from users where id = $1`, id))
}

// Users reads many accounts in one query; an unknown id is absent from the map.
func (s *Store) Users(ctx context.Context, ids []int64) (map[int64]User, error) {
	rows, err := s.Pool.Query(ctx, `select `+userColumns+` from users where id = any($1)`, ids)
	if err != nil {
		return nil, fmt.Errorf("auth: read users: %w", err)
	}
	defer rows.Close()
	out := make(map[int64]User, len(ids))
	for rows.Next() {
		u, err := scanUser(rows)
		if err != nil {
			return nil, err
		}
		out[u.ID] = u
	}
	return out, rows.Err()
}

// CreateSession stores a new browser session and returns it.
func (s *Store) CreateSession(ctx context.Context, userID int64, method string, ttl time.Duration) (Session, error) {
	sess := Session{ID: NewSessionID(), UserID: userID, Method: method, ExpiresAt: time.Now().UTC().Add(ttl)}
	if _, err := s.Pool.Exec(ctx,
		`insert into sessions (id, user_id, method, expires_at) values ($1, $2, $3, $4)`,
		sess.ID, sess.UserID, sess.Method, sess.ExpiresAt); err != nil {
		return Session{}, fmt.Errorf("auth: create session: %w", err)
	}
	return sess, nil
}

// SessionUser resolves a session id to its account, or ErrNotFound when
// the session is unknown or has expired.
func (s *Store) SessionUser(ctx context.Context, id string) (User, error) {
	return scanUser(s.Pool.QueryRow(ctx,
		`select `+userColumns+` from users
		 where id = (select user_id from sessions where id = $1 and expires_at > now())`, id))
}

// DeleteSession signs a browser out.
func (s *Store) DeleteSession(ctx context.Context, id string) error {
	if _, err := s.Pool.Exec(ctx, `delete from sessions where id = $1`, id); err != nil {
		return fmt.Errorf("auth: delete session: %w", err)
	}
	return nil
}

// CreateLoginToken stores a magic-link token's hash.
func (s *Store) CreateLoginToken(ctx context.Context, email string, hash []byte, ttl time.Duration) error {
	if _, err := s.Pool.Exec(ctx,
		`insert into login_tokens (token_hash, email, expires_at) values ($1, $2, now() + $3::interval)`,
		hash, email, fmt.Sprintf("%d seconds", int(ttl.Seconds()))); err != nil {
		return fmt.Errorf("auth: create login token: %w", err)
	}
	return nil
}

// RecentLoginTokens counts the links issued for an address within window,
// which is how the five-per-hour budget is enforced.
func (s *Store) RecentLoginTokens(ctx context.Context, email string, window time.Duration) (int, error) {
	var n int
	if err := s.Pool.QueryRow(ctx,
		`select count(*) from login_tokens where email = $1 and created_at > now() - $2::interval`,
		email, fmt.Sprintf("%d seconds", int(window.Seconds()))).Scan(&n); err != nil {
		return 0, fmt.Errorf("auth: count login tokens: %w", err)
	}
	return n, nil
}

// ConsumeLoginToken spends a magic-link token and returns its address.
// The update is the check: a token already used, or expired, matches no
// row and comes back ErrNotFound, so two clicks cannot both sign in.
func (s *Store) ConsumeLoginToken(ctx context.Context, hash []byte) (string, error) {
	var email string
	err := s.Pool.QueryRow(ctx,
		`update login_tokens set used_at = now()
		 where token_hash = $1 and used_at is null and expires_at > now()
		 returning email`, hash).Scan(&email)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", ErrNotFound
	}
	if err != nil {
		return "", fmt.Errorf("auth: consume login token: %w", err)
	}
	return email, nil
}

// CreatePairingCode issues a device pairing code for a user.
func (s *Store) CreatePairingCode(ctx context.Context, userID int64, ttl time.Duration) (string, error) {
	code := NewPairingCode()
	if _, err := s.Pool.Exec(ctx,
		`insert into pairing_codes (code, user_id, expires_at) values ($1, $2, now() + $3::interval)`,
		code, userID, fmt.Sprintf("%d seconds", int(ttl.Seconds()))); err != nil {
		return "", fmt.Errorf("auth: create pairing code: %w", err)
	}
	return code, nil
}

// ClaimPairingCode spends a pairing code and returns whose it was.
func (s *Store) ClaimPairingCode(ctx context.Context, code string) (int64, error) {
	var userID int64
	err := s.Pool.QueryRow(ctx,
		`update pairing_codes set claimed_at = now()
		 where code = $1 and claimed_at is null and expires_at > now()
		 returning user_id`, code).Scan(&userID)
	if errors.Is(err, pgx.ErrNoRows) {
		return 0, ErrNotFound
	}
	if err != nil {
		return 0, fmt.Errorf("auth: claim pairing code: %w", err)
	}
	return userID, nil
}

// CreateDevice stores a paired companion and returns it.
func (s *Store) CreateDevice(ctx context.Context, userID int64, name, platform string, hash []byte) (Device, error) {
	return s.createDevice(ctx, DeviceKindCompanion, userID, name, platform, hash)
}

func (s *Store) createDevice(ctx context.Context, kind string, userID int64, name, platform string, hash []byte) (Device, error) {
	d := Device{ID: NewDeviceID(), UserID: userID, Name: name, Platform: platform, Kind: kind}
	if err := s.Pool.QueryRow(ctx,
		`insert into devices (id, user_id, name, platform, token_hash, kind) values ($1, $2, $3, $4, $5, $6)
		 returning created_at`, d.ID, userID, name, platform, hash, kind).Scan(&d.CreatedAt); err != nil {
		return Device{}, fmt.Errorf("auth: create device: %w", err)
	}
	return d, nil
}

// DeviceByToken resolves a bearer token to its device and stamps
// last_seen_at, so the account page can show when a companion last
// uploaded. A revoked device matches nothing. An app device past its idle
// limit or its maximum age is revoked here and answers ErrDeviceExpired,
// so the app knows to sign in again.
func (s *Store) DeviceByToken(ctx context.Context, hash []byte) (Device, error) {
	idle, maxAge := s.appTokenLimits()
	var d Device
	err := s.Pool.QueryRow(ctx,
		`update devices set last_seen_at = now()
		 where token_hash = $1 and revoked_at is null and `+liveAppClause+`
		 returning id, user_id, name, platform, kind, created_at, last_seen_at`, hash, interval(idle), interval(maxAge)).
		Scan(&d.ID, &d.UserID, &d.Name, &d.Platform, &d.Kind, &d.CreatedAt, &d.LastSeenAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return Device{}, s.lapseAppDevice(ctx, hash)
	}
	if err != nil {
		return Device{}, fmt.Errorf("auth: read device: %w", err)
	}
	return d, nil
}

// Devices lists a user's live devices, newest first.
func (s *Store) Devices(ctx context.Context, userID int64) ([]Device, error) {
	idle, maxAge := s.appTokenLimits()
	rows, err := s.Pool.Query(ctx,
		`select id, user_id, name, platform, kind, created_at, last_seen_at, addons from devices
		 where user_id = $1 and revoked_at is null and `+liveAppClause+`
		 order by created_at desc`, userID, interval(idle), interval(maxAge))
	if err != nil {
		return nil, fmt.Errorf("auth: list devices: %w", err)
	}
	defer rows.Close()
	out := []Device{}
	for rows.Next() {
		var d Device
		if err := rows.Scan(&d.ID, &d.UserID, &d.Name, &d.Platform, &d.Kind, &d.CreatedAt, &d.LastSeenAt, &d.Addons); err != nil {
			return nil, fmt.Errorf("auth: list devices: %w", err)
		}
		out = append(out, d)
	}
	return out, rows.Err()
}

// RevokeDevice revokes one of a user's own devices. It reports false when
// the id is not theirs or is revoked already.
func (s *Store) RevokeDevice(ctx context.Context, userID int64, id string) (bool, error) {
	tag, err := s.Pool.Exec(ctx,
		`update devices set revoked_at = now() where id = $1 and user_id = $2 and revoked_at is null`, id, userID)
	if err != nil {
		return false, fmt.Errorf("auth: revoke device: %w", err)
	}
	return tag.RowsAffected() == 1, nil
}

// RevokeOtherDevices revokes every live device of userID but keepID (empty keeps none: a
// browser session signing every device out) and answers how many it revoked.
func (s *Store) RevokeOtherDevices(ctx context.Context, userID int64, keepID string) (int64, error) {
	tag, err := s.Pool.Exec(ctx,
		`update devices set revoked_at = now() where user_id = $1 and revoked_at is null and id <> $2`, userID, keepID)
	if err != nil {
		return 0, fmt.Errorf("auth: revoke other devices: %w", err)
	}
	return tag.RowsAffected(), nil
}

// characterColumns is every column both Characters and CharactersByKeys
// select, in the order scanCharacterRows reads them.
const characterColumns = `c.key, c.region, c.ruleset, c.name, coalesce(c.class, ''),
	        coalesce(c.realm_name, ''), c.level, coalesce(c.faction, ''), c.source,
	        coalesce(c.race, ''), coalesce(c.gender, ''), c.equipped_item_level,
	        c.avatar_url, c.render_url,
	        ae.source, ae.captured_at, coalesce(ae.export, ''),
	        g.id, g.name, gc.rank, gc.rank_index, gc.verified_at is not null, c.playstyle`

// characterFrom is the join every character read shares: a character with its addon_exports
// build (spec docs/superpowers/specs/2026-09-22-battlenet-first-design.md §2.5) and its
// current guild membership, if any, attached (spec §6).
const characterFrom = `from characters c
	 left join addon_exports ae on ae.character_key = c.key
	 left join guild_characters gc on gc.character_key = c.key
	 left join guilds g on g.id = gc.guild_id`

// scanCharacterRows reads every row of a characterColumns/characterFrom
// query into Characters, attaching a CharacterGuild wherever the guild
// join matched and decoding the row's export string (buildFieldsFromExport)
// into Build's and the character's own gap-filling fields.
func (s *Store) scanCharacterRows(ctx context.Context, rows pgx.Rows) ([]Character, error) {
	out, err := s.scanCharacters(rows)
	if err != nil {
		return nil, err
	}
	if err := s.attachSyncSummaries(ctx, out); err != nil {
		return nil, err
	}
	return out, nil
}

// attachSyncSummaries fills every Build's sync-history fields (synclog.Summaries) for the
// characters that have a Build.
func (s *Store) attachSyncSummaries(ctx context.Context, chars []Character) error {
	keys := make([]string, 0, len(chars))
	for _, c := range chars {
		if c.Build != nil {
			keys = append(keys, c.Key)
		}
	}
	summaries, err := synclog.Summaries(ctx, s.Pool, keys)
	if err != nil {
		return fmt.Errorf("auth: character sync history: %w", err)
	}
	for i := range chars {
		if chars[i].Build == nil {
			continue
		}
		summary := summaries[chars[i].Key]
		chars[i].Build.MedianSyncGapSec = summary.MedianGapSec
		chars[i].Build.SyncError = summary.SyncError
	}
	return nil
}

func (s *Store) scanCharacters(rows pgx.Rows) ([]Character, error) {
	defer rows.Close()
	out := []Character{}
	for rows.Next() {
		var c Character
		var buildSource *string
		var buildCapturedAt *time.Time
		var export string
		var guildID *int64
		var guildName, rank *string
		var rankIndex *int
		var verified bool
		if err := rows.Scan(&c.Key, &c.Region, &c.Ruleset, &c.Name, &c.Class,
			&c.Realm, &c.Level, &c.Faction, &c.Source,
			&c.Race, &c.Gender, &c.ItemLevel,
			&c.AvatarURL, &c.RenderURL,
			&buildSource, &buildCapturedAt, &export,
			&guildID, &guildName, &rank, &rankIndex, &verified, &c.storedPlaystyle); err != nil {
			return nil, fmt.Errorf("auth: scan characters: %w", err)
		}
		if buildSource != nil && buildCapturedAt != nil {
			c.Build = &CharacterBuild{Source: *buildSource, CapturedAt: *buildCapturedAt}
			s.buildFieldsFromExport(&c, export)
		}
		if guildID != nil {
			c.Guild = &CharacterGuild{
				ID: *guildID, Name: *guildName, Rank: *rank, RankIndex: rankIndex, Verified: verified,
			}
		}
		out = append(out, c)
	}
	return out, rows.Err()
}

// Characters lists the characters linked to an account, each with its
// current guild membership (if any) attached (spec §6).
func (s *Store) Characters(ctx context.Context, userID int64) ([]Character, error) {
	rows, err := s.Pool.Query(ctx,
		`select `+characterColumns+` `+characterFrom+` where c.user_id = $1 order by c.key`, userID)
	if err != nil {
		return nil, fmt.Errorf("auth: list characters: %w", err)
	}
	return s.scanCharacterRows(ctx, rows)
}

// OwnsCharacter reports whether the character key is linked to userID.
func (s *Store) OwnsCharacter(ctx context.Context, userID int64, key string) (bool, error) {
	var owns bool
	err := s.Pool.QueryRow(ctx,
		`select exists (select 1 from characters where key = $1 and user_id = $2)`, key, userID).Scan(&owns)
	if err != nil {
		return false, fmt.Errorf("auth: owns character: %w", err)
	}
	return owns, nil
}

// CharactersByKeys reads the same per-character shape Characters does,
// filtered to a specific set of keys rather than an account — what
// POST /v1/me/exports answers with for the keys it just wrote (spec §4.5).
func (s *Store) CharactersByKeys(ctx context.Context, keys []string) ([]Character, error) {
	if len(keys) == 0 {
		return []Character{}, nil
	}
	rows, err := s.Pool.Query(ctx,
		`select `+characterColumns+` `+characterFrom+` where c.key = any($1) order by c.key`, keys)
	if err != nil {
		return nil, fmt.Errorf("auth: characters by keys: %w", err)
	}
	return s.scanCharacterRows(ctx, rows)
}

// LinkCharacter records a character as belonging to an account. It
// validates that c.Key is exactly the key the character package would
// build from c.Region, c.Ruleset and c.Name — ErrInvalidCharacter
// otherwise, never a raw database error. If the key is new, or belongs
// to no one, or already belongs to userID, the row is created or its
// mutable fields (owner, class) are refreshed. If the key already
// belongs to a different account, it is not moved: LinkCharacter returns
// ErrCharacterClaimed rather than stealing it.
func (s *Store) LinkCharacter(ctx context.Context, userID int64, c Character) error {
	if !character.ValidRegion(c.Region) || !character.ValidRuleset(c.Ruleset) ||
		c.Key != character.Key(c.Region, c.Ruleset, c.Name) {
		return ErrInvalidCharacter
	}
	tag, err := s.Pool.Exec(ctx,
		`insert into characters (key, region, ruleset, name, class, user_id, refreshed_at)
		 values ($1, $2, $3, $4, nullif($5, ''), $6, now())
		 on conflict (key) do update set user_id = excluded.user_id,
		   class = coalesce(excluded.class, characters.class), refreshed_at = now()
		 where characters.user_id = excluded.user_id or characters.user_id is null`,
		c.Key, c.Region, c.Ruleset, c.Name, c.Class, userID)
	if err != nil {
		return fmt.Errorf("auth: link character: %w", err)
	}
	if tag.RowsAffected() == 0 {
		// The row already existed and its owner is neither userID nor
		// nobody: the WHERE guard refused the update.
		return ErrCharacterClaimed
	}
	return nil
}

// MemberKeys answers which of these character keys belong to an
// account. The ingest asks once per fight, so it is one statement
// rather than one per player.
func (s *Store) MemberKeys(ctx context.Context, keys []string) (map[string]bool, error) {
	out := make(map[string]bool, len(keys))
	if len(keys) == 0 {
		return out, nil
	}
	rows, err := s.Pool.Query(ctx,
		`select key from characters where key = any($1) and user_id is not null`, keys)
	if err != nil {
		return nil, fmt.Errorf("auth: member keys: %w", err)
	}
	defer rows.Close()
	for rows.Next() {
		var key string
		if err := rows.Scan(&key); err != nil {
			return nil, fmt.Errorf("auth: member keys: %w", err)
		}
		out[key] = true
	}
	return out, rows.Err()
}

// CharacterLevels answers the level the site holds for each of these
// character keys (the addon import and Battle.net capture fill it). A
// character with no level on record is absent from the answer.
func (s *Store) CharacterLevels(ctx context.Context, keys []string) (map[string]int64, error) {
	out := make(map[string]int64, len(keys))
	if len(keys) == 0 {
		return out, nil
	}
	rows, err := s.Pool.Query(ctx,
		`select key, level from characters where key = any($1) and level is not null and level > 0`, keys)
	if err != nil {
		return nil, fmt.Errorf("auth: character levels: %w", err)
	}
	defer rows.Close()
	for rows.Next() {
		var key string
		var level int64
		if err := rows.Scan(&key, &level); err != nil {
			return nil, fmt.Errorf("auth: character levels: %w", err)
		}
		out[key] = level
	}
	return out, rows.Err()
}

// Guilds lists the guilds an account is a member of, most recently
// active membership first — the "My guild" link in the header reads
// position [0].
func (s *Store) Guilds(ctx context.Context, userID int64) ([]Guild, error) {
	rows, err := s.Pool.Query(ctx,
		`select g.id, g.region, g.ruleset, g.name, m.rank, m.consent, m.verified_at is not null,
		        (select count(distinct v.user_id) from guild_members v
		         where v.guild_id = g.id and v.verified_at is not null)
		 from guilds g
		 join guild_members m on m.guild_id = g.id
		 where m.user_id = $1 order by m.refreshed_at desc`, userID)
	if err != nil {
		return nil, fmt.Errorf("auth: list guilds: %w", err)
	}
	defer rows.Close()
	out := []Guild{}
	for rows.Next() {
		var g Guild
		if err := rows.Scan(&g.ID, &g.Region, &g.Ruleset, &g.Name, &g.Rank, &g.Consent, &g.Verified, &g.VerifiedCount); err != nil {
			return nil, fmt.Errorf("auth: list guilds: %w", err)
		}
		out = append(out, g)
	}
	return out, rows.Err()
}

// GuildRank reports a user's rank in a guild, and whether they are a
// *verified* member at all. reports.mayView/mayEdit read this: an
// unverified guild_characters row (a bare export, possibly forged) must
// never grant view or edit rights on a guild-visible report.
func (s *Store) GuildRank(ctx context.Context, guildID, userID int64) (string, bool, error) {
	var rank string
	err := s.Pool.QueryRow(ctx,
		`select rank from guild_members where guild_id = $1 and user_id = $2 and verified_at is not null`,
		guildID, userID).Scan(&rank)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", false, nil
	}
	if err != nil {
		return "", false, fmt.Errorf("auth: guild rank: %w", err)
	}
	return rank, true, nil
}

// RevokeDeviceByID revokes one device by its id alone, for the device
// itself: the middleware already proved the caller holds its token. It
// reports false when the device is revoked already.
func (s *Store) RevokeDeviceByID(ctx context.Context, id string) (bool, error) {
	tag, err := s.Pool.Exec(ctx,
		`update devices set revoked_at = now() where id = $1 and revoked_at is null`, id)
	if err != nil {
		return false, fmt.Errorf("auth: revoke device: %w", err)
	}
	return tag.RowsAffected() == 1, nil
}

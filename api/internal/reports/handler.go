package reports

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/auth"
	"github.com/jhunthrop/foreversixty/api/internal/character"
	"github.com/jhunthrop/foreversixty/api/internal/httpx"
	"github.com/jhunthrop/foreversixty/api/internal/r2"
)

const (
	// maxJSONBody is the ceiling on the small JSON bodies here.
	maxJSONBody = 8 << 10
	// MinePerPage is the page size of the caller's own report list,
	// the same hundred the rankings page uses.
	MinePerPage = 100
	// officer ranks that may edit a guild's reports.
	rankOfficer = "officer"
	rankLeader  = "leader"
	// reportsFeedMaxAge and reportsFeedStale are the Live public boards
	// class's values (spec §2.2), for GET /v1/reports/recent.
	reportsFeedMaxAge = 30 * time.Second
	reportsFeedStale  = 300 * time.Second
	// reportsObjectMaxAge and reportsObjectStale are the Public
	// per-object reads class's values, for a public report's own body
	// and for GET .../visibility (spec §2.2: "a public report's meta").
	reportsObjectMaxAge = 60 * time.Second
	reportsObjectStale  = 600 * time.Second
)

// Signer hands out signed URLs for a report's files. *r2.Client
// satisfies it; the tests use a stub.
type Signer interface {
	PresignGet(ctx context.Context, key string, ttl time.Duration) (string, error)
}

// Accounts is the part of auth.Store the reports handlers need.
type Accounts interface {
	GuildRanker
	User(ctx context.Context, id int64) (auth.User, error)
}

// GuildClaims is the guilds package's freeze hook (D, 2026-09-21 second
// security review response): whether userID's officer-derived rights
// over guildID are currently suspended by a contested claim (any
// contest freezes, unconditionally, as of the fourth security review
// response - the guild does not need to be "uncorroborated"). *guilds.Store
// satisfies it. A nil Guilds (as every test that does not care about
// claim disputes leaves it) makes mayEdit behave exactly as before this
// hook existed - see its nil check there.
type GuildClaims interface {
	FrozenClaimant(ctx context.Context, guildID, userID int64) (bool, error)
}

// Service serves the report routes.
type Service struct {
	Store    *Store
	Accounts Accounts
	// Guilds answers the claim-freeze hook mayEdit consults (D). Nil is
	// safe and leaves report edit rights exactly as they were before
	// this hook existed.
	Guilds GuildClaims
	Signer Signer
	// Rank withdraws a report's ranking rows when a patch takes the
	// report out of the visibilities that may rank. Nil leaves the
	// rows in place, which is only ever right in a test that is not
	// looking at rankings.
	Rank Ranker
	// PublicBaseURL is the site, which serves public report files from
	// the bucket at /logs-data/.
	PublicBaseURL string
	// APIBaseURL is this service, which serves a private report's files
	// through signed redirects.
	APIBaseURL string
	// Completed is told when a patch sets the guild of a complete
	// report, the late attribution a raid match waits on. Nil tells
	// nobody.
	Completed Completed
	// Moved is told when a patch sets a report's guild, so a match the report held in another
	// guild is released. Nil tells nobody.
	Moved GuildMoved
	// Visibility is told when a patch changes a report's visibility. Nil tells nobody.
	Visibility VisibilityChanged
	// Objects reads report.json and the fight summaries back out of the bucket, for the app's
	// reads (appreads.go). Nil answers those reads 503.
	Objects Objects
	// Places puts a parse in its bracket for GET /v1/reports/{id}/me. Nil leaves every
	// percentile null.
	Places Placer
	Log    *slog.Logger

	completions completions
}

// Mount registers the report routes that are not ingest.
func Mount(mux *http.ServeMux, s *Service) {
	mux.HandleFunc("POST /v1/reports", auth.Require(s.create))
	mux.HandleFunc("GET /v1/reports", auth.RequireSession(s.mine))
	mux.HandleFunc("GET /v1/reports/recent", s.recent)
	mux.HandleFunc("GET /v1/guilds/{id}/reports", auth.RequireSession(s.guildReports))
	mux.HandleFunc("GET /v1/reports/{id}", s.get)
	mux.HandleFunc("PATCH /v1/reports/{id}", auth.Require(s.patch))
	mux.Handle("POST /v1/reports/{id}/heartbeat", httpx.RateLimitByKey(1, time.Minute, deviceRateLimitKey)(auth.RequireDevice(s.heartbeat)))
	mux.HandleFunc("GET /v1/reports/{id}/visibility", s.visibility)
	mux.HandleFunc("GET /v1/reports/{id}/access", auth.RequireSession(s.access))
	mux.HandleFunc("GET /v1/reports/{id}/files/{path...}", s.file)
	mux.HandleFunc("GET /reports/{id}/card.png", s.card)
	MountApp(mux, s)
}

func (s *Service) logger() *slog.Logger {
	if s.Log != nil {
		return s.Log
	}
	return slog.Default()
}

func (s *Service) fail(w http.ResponseWriter, r *http.Request, op string, err error, message string) {
	s.logger().Error("reports", "id", httpx.RequestIDFrom(r.Context()), "op", op, "err", err)
	httpx.WriteError(w, r, http.StatusInternalServerError, "internal", message, nil)
}

// CreateInput is the body of POST /v1/reports.
type CreateInput struct {
	Title            string          `json:"title"`
	Visibility       string          `json:"visibility"`
	Zone             string          `json:"zone"`
	LoggingCharacter *CharacterInput `json:"logging_character"`
}

// CharacterInput is a character as a client names it: the logging
// character of a report, on create and on patch.
type CharacterInput struct {
	Region  string `json:"region"`
	Ruleset string `json:"ruleset"`
	Name    string `json:"name"`
}

// loggingKey validates a client's logging character and returns its
// key. A nil or nameless character is no character and no error; a
// region or ruleset the API does not know is valid false, so create
// and patch refuse it in one voice.
func loggingKey(c *CharacterInput) (key *string, valid bool) {
	if c == nil || c.Name == "" {
		return nil, true
	}
	if !character.ValidRegion(c.Region) || !character.ValidRuleset(c.Ruleset) {
		return nil, false
	}
	k := character.Key(c.Region, c.Ruleset, c.Name)
	return &k, true
}

const msgBadCharacter = "region must be one of us, eu, kr, tw, cn and ruleset one of normal, pvp, rp, hardcore"

func (s *Service) create(w http.ResponseWriter, r *http.Request) {
	var in CreateInput
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxJSONBody)).Decode(&in); err != nil {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "body must be JSON", nil)
		return
	}
	if !ValidVisibility(in.Visibility) {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "that is not a visibility",
			map[string]string{"visibility": "one of public, unlisted, private, guild"})
		return
	}
	a := auth.ActorFrom(r.Context())
	owner := a.UserID
	rep := Report{
		ID: auth.NewReportID(), OwnerID: &owner, Title: strings.TrimSpace(in.Title),
		Visibility: in.Visibility, Zone: strings.TrimSpace(in.Zone), Status: StatusLive,
	}
	key, valid := loggingKey(in.LoggingCharacter)
	if !valid {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "that is not a character",
			map[string]string{"logging_character": msgBadCharacter})
		return
	}
	rep.LoggingCharacter = key
	stored, err := s.Store.Create(r.Context(), rep)
	if err != nil {
		s.fail(w, r, "create", err, "could not start that report just now")
		return
	}
	httpx.WriteOK(w, r, http.StatusCreated, map[string]any{
		"id": stored.ID, "created_at": stored.CreatedAt,
	})
}

// Summary is one row of the signed-in person's own report list.
type Summary struct {
	ID         string    `json:"id"`
	Title      string    `json:"title"`
	Zone       string    `json:"zone"`
	Status     string    `json:"status"`
	Visibility string    `json:"visibility"`
	CreatedAt  time.Time `json:"created_at"`
	FightCount int       `json:"fight_count"`
	// KillCount is how many of those fights were boss kills, which is
	// what the list shows beside the count: "8 fights, 3 kills".
	KillCount int `json:"kill_count"`
	// BossCount is how many DISTINCT bosses those kills were: two Onyxia kills in one night
	// are one boss, which is what the guild pages count and what the row prints.
	BossCount int `json:"boss_count"`
	// LoggingCharacter, LastUploadAt and HeartbeatAt are what the single-report meta
	// answers under the same names, with the same rules, so a row can credit its
	// character and say Quiet or Live without opening each report.
	LoggingCharacter *LoggingCharacter `json:"logging_character"`
	LastUploadAt     *time.Time        `json:"last_upload_at"`
	HeartbeatAt      *time.Time        `json:"heartbeat_at"`
	// StartedAt is the log's first fight (fights.start_ms), the night it was played: "Your
	// reports" dates a row by it, not by the upload. Null before any fight arrives.
	StartedAt *time.Time `json:"started_at"`
}

// MinePage is the body of GET /v1/reports?mine=1.
type MinePage struct {
	Rows    []Summary `json:"rows"`
	Total   int       `json:"total"`
	Page    int       `json:"page"`
	PerPage int       `json:"per_page"`
}

// mine lists the caller's own reports, newest first. It is the only
// listing this service offers: there is no browsing other people's.
func (s *Service) mine(w http.ResponseWriter, r *http.Request) {
	if r.URL.Query().Get("mine") != "1" {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid",
			"this route lists your own reports", map[string]string{"mine": "pass mine=1"})
		return
	}
	page := 1
	if v := r.URL.Query().Get("page"); v != "" {
		n, err := strconv.Atoi(v)
		if err != nil || n < 1 {
			httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "page must be 1 or more",
				map[string]string{"page": "a page number from 1"})
			return
		}
		page = n
	}
	rows, total, err := s.Store.OwnedBy(r.Context(), auth.ActorFrom(r.Context()).UserID, page, MinePerPage)
	if err != nil {
		s.fail(w, r, "mine", err, "could not list your reports just now")
		return
	}
	httpx.CachePrivate(w)
	httpx.WriteOK(w, r, http.StatusOK, MinePage{
		Rows: rows, Total: total, Page: page, PerPage: MinePerPage,
	})
}

// guildReports lists a guild's own reports, newest first: the guild tab
// on "Your reports" (design/specs/2026-10-04-logs-landing.md §4.C.1).
// Shaped exactly like MinePage, the body GET /v1/reports?mine=1 already
// returns, so the page's existing row-rendering component serves this
// list unchanged. Authorized the same way mayView already grants a
// guild member read access to one of that guild's own guild-visibility
// reports: a verified member (any rank) sees the set; everyone else -
// including a caller who is signed in but not a member - gets the same
// 404 a stranger gets reading a private report, never a 403 that would
// confirm the guild's existence or this caller's absence from it.
func (s *Service) guildReports(w http.ResponseWriter, r *http.Request) {
	guildID, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil || guildID < 1 {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
		return
	}
	a := auth.ActorFrom(r.Context())
	if !a.IsModerator() {
		if _, ok, err := s.Accounts.GuildRank(r.Context(), guildID, a.UserID); err != nil {
			s.fail(w, r, "guildReports", err, "could not list that guild's reports just now")
			return
		} else if !ok {
			httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
			return
		}
	}
	page := 1
	if v := r.URL.Query().Get("page"); v != "" {
		n, err := strconv.Atoi(v)
		if err != nil || n < 1 {
			httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "page must be 1 or more",
				map[string]string{"page": "a page number from 1"})
			return
		}
		page = n
	}
	rows, total, err := s.Store.ForGuild(r.Context(), guildID, page, MinePerPage)
	if err != nil {
		s.fail(w, r, "guildReports", err, "could not list that guild's reports just now")
		return
	}
	httpx.CachePrivate(w)
	httpx.WriteOK(w, r, http.StatusOK, MinePage{
		Rows: rows, Total: total, Page: page, PerPage: MinePerPage,
	})
}

func (s *Service) get(w http.ResponseWriter, r *http.Request) {
	rep, err := s.Store.Get(r.Context(), r.PathValue("id"))
	if errors.Is(err, ErrNotFound) {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such report", nil)
		return
	}
	if err != nil {
		s.fail(w, r, "get", err, "could not load that report just now")
		return
	}
	if !s.mayView(r, rep) {
		// A private report answers 404 rather than 403: whether a
		// report exists is itself private.
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such report", nil)
		return
	}
	view, err := s.view(r.Context(), rep)
	if err != nil {
		s.fail(w, r, "get", err, "could not load that report just now")
		return
	}
	if r.URL.Query().Get("fold") == foldTrash {
		view.TrashGroups = s.trashGroupsFor(r.Context(), r, rep.ID)
	}
	if rep.Visibility == Public || rep.Visibility == Unlisted {
		httpx.CachePublic(w, reportsObjectMaxAge, reportsObjectStale)
	} else {
		httpx.CachePrivate(w)
	}
	httpx.WriteOK(w, r, http.StatusOK, view)
}

// view assembles the report body the page reads.
func (s *Service) view(ctx context.Context, rep Report) (View, error) {
	fights, err := s.Store.Fights(ctx, rep.ID)
	if err != nil {
		return View{}, err
	}
	players, err := s.Store.Players(ctx, rep.ID)
	if err != nil {
		return View{}, err
	}
	v := View{
		ID: rep.ID, Title: rep.Title, Visibility: rep.Visibility, Zone: rep.DisplayZone(),
		Status: rep.Status, EngineVersion: rep.EngineVersion, Fights: fights, Players: players,
		CreatedAt: rep.CreatedAt, DataBaseURL: s.dataBaseURL(rep), Source: SourceOf(rep.Source, rep.SourceCode),
	}
	last, err := s.Store.LastUpload(ctx, rep.ID)
	if err != nil {
		return View{}, err
	}
	v.LastUploadAt = &last
	if v.HeartbeatAt, err = s.Store.HeartbeatAt(ctx, rep.ID); err != nil {
		return View{}, err
	}
	if rep.Flagged != nil {
		v.Flagged = *rep.Flagged
	}
	if rep.OwnerID != nil {
		owner := Owner{ID: *rep.OwnerID}
		if u, err := s.Accounts.User(ctx, *rep.OwnerID); err == nil {
			// PublicName, never Name: this body is served to anyone
			// holding the link of a public or unlisted report, and an
			// account signed in by email has no battletag to show.
			owner.Battletag = u.PublicName()
		}
		v.Owner = &owner
	}
	if rep.LoggingCharacter != nil {
		v.LoggingCharacter = s.loggingCharacter(ctx, *rep.LoggingCharacter)
	}
	if rep.GuildID != nil {
		g, err := s.guild(ctx, *rep.GuildID)
		if err != nil {
			return View{}, err
		}
		v.Guild = g
	}
	return v, nil
}

// loggingCharacter names the character key: its name from the characters table when the key
// resolves, else the key's last segment title-cased ("bow-jackzon" is "Bow Jackzon"). A name
// that cannot be read is never an error on the report page.
func (s *Service) loggingCharacter(ctx context.Context, key string) *LoggingCharacter {
	var name string
	if err := s.Store.Pool.QueryRow(ctx, `select name from characters where key = $1`, key).Scan(&name); err != nil {
		name = ""
	}
	return characterRef(key, name)
}

// characterRef is the LoggingCharacter for key: name when the characters table has one, else
// the key's last segment title-cased. The report meta and the report lists share it.
func characterRef(key, name string) *LoggingCharacter {
	if name != "" {
		return &LoggingCharacter{Key: key, Name: name}
	}
	slug := key[strings.LastIndex(key, "/")+1:]
	words := strings.Fields(strings.ReplaceAll(slug, "-", " "))
	for i, w := range words {
		words[i] = strings.ToUpper(w[:1]) + w[1:]
	}
	return &LoggingCharacter{Key: key, Name: strings.Join(words, " ")}
}

func (s *Service) guild(ctx context.Context, id int64) (*GuildRef, error) {
	g := GuildRef{ID: id}
	err := s.Store.Pool.QueryRow(ctx,
		`select name, region, ruleset from guilds where id = $1`, id).Scan(&g.Name, &g.Region, &g.Ruleset)
	if err != nil {
		return nil, fmt.Errorf("reports: read guild %d: %w", id, err)
	}
	return &g, nil
}

// dataBaseURL is where the island reads the report's files. Public and
// unlisted reports are served straight off the bucket by the site
// Worker; everything else goes through this service's signed redirects,
// which /v1/reports/{id}/access hands out.
func (s *Service) dataBaseURL(rep Report) string {
	if rep.Visibility == Public || rep.Visibility == Unlisted {
		return s.PublicBaseURL + "/logs-data/reports/" + rep.ID
	}
	return s.APIBaseURL + "/v1/reports/" + rep.ID + "/files"
}

func (s *Service) patch(w http.ResponseWriter, r *http.Request) {
	rep, err := s.Store.Get(r.Context(), r.PathValue("id"))
	if errors.Is(err, ErrNotFound) {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such report", nil)
		return
	}
	if err != nil {
		s.fail(w, r, "patch", err, "could not change that report just now")
		return
	}
	if !s.mayView(r, rep) {
		// Same rule as every read path: whether a private report exists
		// is itself private, so a caller who could not even see it gets
		// the same 404 as a caller patching an id that does not exist -
		// never the 403 that would confirm it is there.
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such report", nil)
		return
	}
	may, err := s.mayEdit(r.Context(), auth.ActorFrom(r.Context()), rep)
	if err != nil {
		s.fail(w, r, "patch", err, "could not change that report just now")
		return
	}
	if !may {
		httpx.WriteError(w, r, http.StatusForbidden, "forbidden", "that report is not yours to change", nil)
		return
	}
	var p Patch
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxJSONBody)).Decode(&p); err != nil {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "body must be JSON", nil)
		return
	}
	if p.Visibility != nil && !ValidVisibility(*p.Visibility) {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "that is not a visibility",
			map[string]string{"visibility": "one of public, unlisted, private, guild"})
		return
	}
	// The companion reads who is logging from the combat log, which can
	// be after the report exists (the addon's record of the character
	// may arrive on a later logout), so the logging character can be
	// set here with the validation create applies. The caller already
	// passed mayEdit: the report's owner, which a device token is.
	key, valid := loggingKey(p.LoggingCharacter)
	if !valid {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "that is not a character",
			map[string]string{"logging_character": msgBadCharacter})
		return
	}
	p.loggingKey = key
	if p.GuildID != nil {
		// Setting guild_id hands that guild's officers edit rights on
		// this report (via mayEdit) and its members read rights once
		// visibility is guild, so the caller needs standing in the
		// guild they are naming, not just in the report they own. A
		// moderator keeps the same wider reach mayEdit already gives
		// them elsewhere in this handler.
		a := auth.ActorFrom(r.Context())
		if !a.IsModerator() {
			rank, ok, err := s.Accounts.GuildRank(r.Context(), *p.GuildID, a.UserID)
			if err != nil {
				s.fail(w, r, "patch", err, "could not change that report just now")
				return
			}
			if !ok || (rank != rankOfficer && rank != rankLeader) {
				httpx.WriteError(w, r, http.StatusForbidden, "forbidden",
					"you must be an officer of that guild to attach a report to it", nil)
				return
			}
		}
	}
	if p.Title != nil {
		trimmed := strings.TrimSpace(*p.Title)
		p.Title = &trimmed
	}
	// A report that stops being rankable takes its ranking rows with
	// it: the body 404s from here on, and leaving the rows would keep
	// publishing the player keys, names, guild and numbers the owner
	// just withdrew. Only the crossing is acted on, so patching a
	// report that is already private is not a second withdrawal, and
	// a patch that does not touch visibility withdraws nothing. The
	// way back is deliberately one-way: re-ranking a report returned
	// to public would have to re-derive every fight, and nothing asks
	// for it.
	//
	// This runs before the update, not after. A withdrawal that fails
	// then leaves a report that is still public and still rankable, so
	// the retry crosses again and withdraws again; the other order
	// would leave a private report's rows on the leaderboards with
	// nothing left to notice them.
	if s.Rank != nil && p.Visibility != nil && Ranked(rep.Visibility) && !Ranked(*p.Visibility) {
		if err := s.Rank.RemoveReport(r.Context(), rep.ID, ReasonNotRankable); err != nil {
			s.fail(w, r, "patch", err, "could not change that report just now")
			return
		}
	}
	updated, err := s.Store.Update(r.Context(), rep.ID, p)
	if err != nil {
		s.fail(w, r, "patch", err, "could not change that report just now")
		return
	}
	if p.GuildID != nil {
		s.guildSet(r, updated)
	}
	if updated.Visibility != rep.Visibility {
		s.visibilitySet(r, updated.ID)
	}
	view, err := s.view(r.Context(), updated)
	if err != nil {
		s.fail(w, r, "patch", err, "could not change that report just now")
		return
	}
	httpx.WriteOK(w, r, http.StatusOK, view)
}

// DrainCompletions waits, until ctx ends, for the hooks guild patches started.
func (s *Service) DrainCompletions(ctx context.Context) error { return s.completions.drain(ctx) }

// guildSet runs, detached, what a patch that sets a report's guild starts: release any match a
// raid of another guild holds (Moved), then, for a complete report, the completion hook.
func (s *Service) guildSet(r *http.Request, rep Report) {
	by := auth.ActorFrom(r.Context()).UserID
	s.completions.run(r.Context(), s.Log, rep.ID, func(ctx context.Context) {
		if s.Moved != nil {
			s.Moved.ReportGuildMoved(ctx, rep.ID, by)
		}
		if rep.Status == StatusComplete {
			callCompleted(ctx, s.Completed, rep.ID)
		}
	})
}

// visibilitySet runs, detached, the visibility hook for a report whose visibility a patch changed.
func (s *Service) visibilitySet(r *http.Request, reportID string) {
	if s.Visibility == nil {
		return
	}
	s.completions.run(r.Context(), s.Log, reportID, func(ctx context.Context) {
		s.Visibility.ReportVisibilityChanged(ctx, reportID)
	})
}

// visibility is what the site Worker asks before serving a report's
// files off the bucket.
func (s *Service) visibility(w http.ResponseWriter, r *http.Request) {
	rep, err := s.Store.Get(r.Context(), r.PathValue("id"))
	if errors.Is(err, ErrNotFound) {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such report", nil)
		return
	}
	if err != nil {
		s.fail(w, r, "visibility", err, "could not read that report just now")
		return
	}
	httpx.CachePublic(w, reportsObjectMaxAge, reportsObjectStale)
	httpx.WriteOK(w, r, http.StatusOK, map[string]string{"visibility": rep.Visibility})
}

// access hands a signed-in reader a base URL for a report whose files
// the Worker refuses to serve.
//
// The contract calls for "signed R2 URLs valid 10 minutes" behind one
// data_base_url. One signature cannot cover a whole prefix, and the
// island reads report.json and then a summary per fight on demand, so
// the base URL points at this service's own file route, which checks
// the session again and redirects each request to a freshly signed URL
// for that one object. The island's code is then the same for a public
// report and a private one.
func (s *Service) access(w http.ResponseWriter, r *http.Request) {
	rep, err := s.Store.Get(r.Context(), r.PathValue("id"))
	if errors.Is(err, ErrNotFound) {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such report", nil)
		return
	}
	if err != nil {
		s.fail(w, r, "access", err, "could not open that report just now")
		return
	}
	if !s.mayView(r, rep) {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such report", nil)
		return
	}
	httpx.CachePrivate(w)
	httpx.WriteOK(w, r, http.StatusOK, map[string]any{
		"data_base_url": s.APIBaseURL + "/v1/reports/" + rep.ID + "/files",
		"expires_in":    int(r2.AccessTTL.Seconds()),
	})
}

// file redirects one of a report's objects to a signed R2 URL. Only the
// files a report page reads are reachable: raw chunks are private to
// their owner and are not served here.
func (s *Service) file(w http.ResponseWriter, r *http.Request) {
	rep, err := s.Store.Get(r.Context(), r.PathValue("id"))
	if errors.Is(err, ErrNotFound) {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such report", nil)
		return
	}
	if err != nil {
		s.fail(w, r, "file", err, "could not open that file just now")
		return
	}
	if !s.mayView(r, rep) {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such report", nil)
		return
	}
	path := r.PathValue("path")
	if !readablePath(path) {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such file", nil)
		return
	}
	if s.Signer == nil {
		httpx.WriteError(w, r, http.StatusServiceUnavailable, "unavailable",
			"report files are not configured on this deployment", nil)
		return
	}
	// The key is built from store.Keys out of the report's own id, never
	// a raw concatenation of the request's path: a request can only ever
	// name one of the objects readablePath has already accepted, and
	// never reach outside that report's own prefix.
	key, ok := objectKey(rep.ID, path)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such file", nil)
		return
	}
	url, err := s.Signer.PresignGet(r.Context(), key, r2.AccessTTL)
	if err != nil {
		s.fail(w, r, "file", err, "could not open that file just now")
		return
	}
	w.Header().Set("Cache-Control", "private, max-age=60")
	http.Redirect(w, r, url, http.StatusFound)
}

// readablePath allows exactly the objects the report page reads:
// report.json and a fight's summary, events, or live snapshot. Anything
// else - raw chunks above all - is refused, and no path may climb.
func readablePath(path string) bool {
	if path == "" || strings.Contains(path, "..") {
		return false
	}
	if path == "report.json" {
		return true
	}
	_, file, ok := fightPath(path)
	if !ok {
		return false
	}
	switch file {
	case "summary.json", "events.parquet", "live.json":
		return true
	}
	return false
}

// fightPath parses the fights/<n>/<file> shape of a path, which is the
// only shape readablePath accepts besides the bare report.json.
func fightPath(path string) (index int, file string, ok bool) {
	rest, ok := strings.CutPrefix(path, "fights/")
	if !ok {
		return 0, "", false
	}
	indexStr, file, ok := strings.Cut(rest, "/")
	if !ok {
		return 0, "", false
	}
	n, err := strconv.Atoi(indexStr)
	if err != nil {
		return 0, "", false
	}
	return n, file, true
}

// objectKey turns a path readablePath has already accepted into the R2
// object key it names, built from store.Keys out of reportID rather
// than the path itself - the r2 client does not confine keys on its
// own, so nothing here may hand it a key assembled from request input.
func objectKey(reportID, path string) (string, bool) {
	keys := Keys(reportID)
	if path == "report.json" {
		return keys.Report(), true
	}
	n, file, ok := fightPath(path)
	if !ok {
		return "", false
	}
	switch file {
	case "summary.json":
		return keys.FightSummary(n), true
	case "events.parquet":
		return keys.FightEvents(n), true
	case "live.json":
		return keys.FightLive(n), true
	}
	return "", false
}

// mayView applies MayView, the one visibility rule, to the request's actor.
func (s *Service) mayView(r *http.Request, rep Report) bool {
	return MayView(r.Context(), auth.ActorFrom(r.Context()), rep, s.Accounts)
}

// mayEdit is the owner, a moderator, or an officer of the report's
// guild - except that a disputed claimant's officer-derived right is
// suspended while their guild's claim is contested and frozen (D,
// 2026-09-21 second security review response): their own reports (the
// OwnerID check above) are unaffected, as is every other verified
// officer and every moderator, since this freeze check only ever runs
// after the rank check below has already granted standing.
func (s *Service) mayEdit(ctx context.Context, a auth.Actor, rep Report) (bool, error) {
	if !a.Signed() {
		return false, nil
	}
	if a.IsModerator() || (rep.OwnerID != nil && *rep.OwnerID == a.UserID) {
		return true, nil
	}
	if rep.GuildID == nil {
		return false, nil
	}
	rank, ok, err := s.Accounts.GuildRank(ctx, *rep.GuildID, a.UserID)
	if err != nil || !ok {
		return false, err
	}
	if rank != rankOfficer && rank != rankLeader {
		return false, nil
	}
	if s.Guilds != nil {
		frozen, err := s.Guilds.FrozenClaimant(ctx, *rep.GuildID, a.UserID)
		if err != nil {
			return false, err
		}
		if frozen {
			return false, nil
		}
	}
	return true, nil
}

// deviceRateLimitKey keys a limiter by the calling device, so one companion's budget is its own
// and a second device on the same account does not spend it. A request with no device is exempt
// here and refused by RequireDevice.
func deviceRateLimitKey(r *http.Request) (string, bool) {
	id := auth.ActorFrom(r.Context()).DeviceID
	return id, id != ""
}

// heartbeat is POST /v1/reports/{id}/heartbeat: the companion says it is still tailing the
// report. Only the device of the report's owner may; any other report answers 404, as a private
// one does elsewhere, so the route does not say which ids exist. The device limiter allows one
// a minute.
func (s *Service) heartbeat(w http.ResponseWriter, r *http.Request) {
	rep, err := s.Store.Get(r.Context(), r.PathValue("id"))
	if err == nil && (rep.OwnerID == nil || *rep.OwnerID != auth.ActorFrom(r.Context()).UserID) {
		err = ErrNotFound
	}
	if errors.Is(err, ErrNotFound) {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such report", nil)
		return
	}
	if err == nil {
		err = s.Store.Heartbeat(r.Context(), rep.ID)
	}
	if err != nil {
		s.fail(w, r, "heartbeat", err, "could not record that just now")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

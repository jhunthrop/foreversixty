package reports

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/jhunthrop/foreversixty/api/internal/rating/presence"
	"github.com/jhunthrop/foreversixty/api/internal/reportguild"
	"github.com/jhunthrop/foreversixty/logs/engine/fight"
	"github.com/jhunthrop/foreversixty/logs/engine/store"
)

// ErrNotFound is returned for a report, fight, or upload that is not there.
var ErrNotFound = errors.New("reports: not found")

// ErrOverlap is returned when a raw chunk's range overlaps a stored range
// that is not the same chunk.
var ErrOverlap = errors.New("reports: the offset overlaps a different stored range")

// Store is every report read and write.
type Store struct{ Pool *pgxpool.Pool }

const reportColumns = `id, owner_id, guild_id, title, visibility, zone, status, engine_version,
	upload_id, logging_character, health, flagged, created_at, completed_at, coalesce(log_zone, ''),
	coalesce(source, ''), coalesce(source_code, '')`

func scanReport(row pgx.Row) (Report, error) {
	var r Report
	err := row.Scan(&r.ID, &r.OwnerID, &r.GuildID, &r.Title, &r.Visibility, &r.Zone, &r.Status,
		&r.EngineVersion, &r.UploadID, &r.LoggingCharacter, &r.Health, &r.Flagged, &r.CreatedAt, &r.CompletedAt,
		&r.LogZone, &r.Source, &r.SourceCode)
	if errors.Is(err, pgx.ErrNoRows) {
		return Report{}, ErrNotFound
	}
	if err != nil {
		return Report{}, fmt.Errorf("reports: read: %w", err)
	}
	return r, nil
}

// Create inserts a report.
func (s *Store) Create(ctx context.Context, r Report) (Report, error) {
	created, err := scanReport(s.Pool.QueryRow(ctx,
		`insert into reports (id, owner_id, guild_id, title, visibility, zone, status, upload_id, logging_character,
		   source, source_code)
		 values ($1, $2, $3, $4, $5, $6, $7, $8, $9, nullif($10, ''), nullif($11, '')) returning `+reportColumns,
		r.ID, r.OwnerID, r.GuildID, r.Title, r.Visibility, r.Zone, r.Status, r.UploadID, r.LoggingCharacter,
		r.Source, r.SourceCode))
	if err != nil {
		return Report{}, fmt.Errorf("reports: create %s: %w", r.ID, err)
	}
	return created, nil
}

// ImportedCodes is every source code already imported from source, so an import never
// takes the same report twice.
func (s *Store) ImportedCodes(ctx context.Context, source string) (map[string]bool, error) {
	rows, err := s.Pool.Query(ctx, `select source_code from reports where source = $1`, source)
	if err != nil {
		return nil, fmt.Errorf("reports: imported codes from %s: %w", source, err)
	}
	defer rows.Close()
	out := map[string]bool{}
	for rows.Next() {
		var code string
		if err := rows.Scan(&code); err != nil {
			return nil, fmt.Errorf("reports: imported codes from %s: %w", source, err)
		}
		out[code] = true
	}
	return out, rows.Err()
}

// Get reads one report.
func (s *Store) Get(ctx context.Context, id string) (Report, error) {
	return scanReport(s.Pool.QueryRow(ctx, `select `+reportColumns+` from reports where id = $1`, id))
}

// reportSummaryColumns is the Summary projection OwnedBy and ForGuild
// both select: each one's own fight and kill counts alongside the
// report's own columns. The two differ only in their where clause -
// one caller's own reports, the other a guild's - so the column list
// and the scan that reads it (scanSummaries) are shared rather than
// copied, per DRY.
const reportSummaryColumns = `r.id, r.title, r.zone, r.status, r.visibility, r.created_at,
	        (select count(*) from fights f where f.report_id = r.id),
	        (select count(*) from fights f where f.report_id = r.id and f.kill
	           and f.encounter_id is not null),
	        (select count(distinct f.encounter_id) from fights f where f.report_id = r.id and f.kill
	           and f.encounter_id is not null),
	        r.logging_character,
	        (select c.name from characters c where c.key = r.logging_character),
	        greatest(r.created_at, coalesce((select max(f.uploaded_at) from fights f where f.report_id = r.id), r.created_at)),
	        r.heartbeat_at,
	        (select to_timestamp(min(f.start_ms) / 1000.0) from fights f where f.report_id = r.id)`

// scanSummaries reads every row of a query built on
// reportSummaryColumns, in the column order it lists.
func scanSummaries(rows pgx.Rows) ([]Summary, error) {
	defer rows.Close()
	out := []Summary{}
	for rows.Next() {
		var s Summary
		var key, name *string
		var last time.Time
		if err := rows.Scan(&s.ID, &s.Title, &s.Zone, &s.Status, &s.Visibility,
			&s.CreatedAt, &s.FightCount, &s.KillCount, &s.BossCount, &key, &name, &last, &s.HeartbeatAt, &s.StartedAt); err != nil {
			return nil, fmt.Errorf("reports: scan summary: %w", err)
		}
		s.LastUploadAt = &last
		if key != nil {
			n := ""
			if name != nil {
				n = *name
			}
			s.LoggingCharacter = characterRef(*key, n)
		}
		out = append(out, s)
	}
	return out, rows.Err()
}

// OwnedBy lists a user's own reports, newest first, with the count of
// fights each one holds.
func (s *Store) OwnedBy(ctx context.Context, userID int64, page, perPage int) ([]Summary, int, error) {
	var total int
	if err := s.Pool.QueryRow(ctx,
		`select count(*) from reports where owner_id = $1`, userID).Scan(&total); err != nil {
		return nil, 0, fmt.Errorf("reports: count of %d: %w", userID, err)
	}
	rows, err := s.Pool.Query(ctx,
		`select `+reportSummaryColumns+`
		 from reports r where r.owner_id = $1
		 order by r.created_at desc limit $2 offset $3`, userID, perPage, (page-1)*perPage)
	if err != nil {
		return nil, 0, fmt.Errorf("reports: list of %d: %w", userID, err)
	}
	out, err := scanSummaries(rows)
	if err != nil {
		return nil, 0, fmt.Errorf("reports: list of %d: %w", userID, err)
	}
	return out, total, nil
}

// ForGuild lists a guild's own reports, newest first: its
// guild-visibility reports plus its public ones - the same set a
// member's mayView already grants them on any one report of that
// guild's (handler.go). A report is the guild's as the matcher reads it
// (reportguild.Is): set by an officer, or attributed from its logger's
// verified standing. Shaped and queried exactly like OwnedBy, whose
// column list and scan it shares (reportSummaryColumns, scanSummaries);
// only the where clause differs.
func (s *Store) ForGuild(ctx context.Context, guildID int64, page, perPage int) ([]Summary, int, error) {
	var total int
	if err := s.Pool.QueryRow(ctx,
		`select count(*) from reports r where `+reportguild.Is("r", "$1")+` and r.visibility in ($2, $3)`,
		guildID, GuildTo, Public).Scan(&total); err != nil {
		return nil, 0, fmt.Errorf("reports: count for guild %d: %w", guildID, err)
	}
	rows, err := s.Pool.Query(ctx,
		`select `+reportSummaryColumns+`
		 from reports r where `+reportguild.Is("r", "$1")+` and r.visibility in ($2, $3)
		 order by r.created_at desc limit $4 offset $5`,
		guildID, GuildTo, Public, perPage, (page-1)*perPage)
	if err != nil {
		return nil, 0, fmt.Errorf("reports: list for guild %d: %w", guildID, err)
	}
	out, err := scanSummaries(rows)
	if err != nil {
		return nil, 0, fmt.Errorf("reports: list for guild %d: %w", guildID, err)
	}
	return out, total, nil
}

// Recent lists the newest complete public reports that are not flagged (presence.EvidenceReport:
// a flagged report is evidence of nothing, so the public feed does not list it), keyset-paged on
// (created_at, id) so a page inserted between two reads of the feed is
// never duplicated or skipped the way an offset page would be. before
// nil reads the first page. The row's guild is the report's as the matcher reads it
// (reportguild.Of): set by an officer, or attributed from its logger's verified standing.
func (s *Store) Recent(ctx context.Context, before *recentCursor, limit int) ([]RecentSummary, error) {
	var beforeCreated *time.Time
	var beforeID *string
	if before != nil {
		beforeCreated, beforeID = &before.CreatedAt, &before.ID
	}
	rows, err := s.Pool.Query(ctx,
		`select r.id, coalesce(nullif(r.title, ''), r.zone), r.created_at,
		        (select count(*) from fights f where f.report_id = r.id),
		        (select count(*) from fights f where f.report_id = r.id and f.kill
		           and f.encounter_id is not null),
		        (select count(distinct f.encounter_id) from fights f where f.report_id = r.id and f.kill
		           and f.encounter_id is not null),
		        coalesce(g.name, ''), coalesce(r.source, ''), coalesce(r.source_code, '')
		 from reports r
		 left join guilds g on g.id = `+reportguild.Of("r")+`
		 where r.visibility = $1 and `+presence.EvidenceReport("r")+` and r.status = $2
		   and ($3::timestamptz is null or (r.created_at, r.id) < ($3, $4))
		 order by r.created_at desc, r.id desc
		 limit $5`,
		Public, StatusComplete, beforeCreated, beforeID, limit)
	if err != nil {
		return nil, fmt.Errorf("reports: recent: %w", err)
	}
	defer rows.Close()
	out := []RecentSummary{}
	for rows.Next() {
		var row RecentSummary
		var source, code string
		if err := rows.Scan(&row.ID, &row.Title, &row.CreatedAt, &row.FightCount,
			&row.KillCount, &row.BossCount, &row.GuildName, &source, &code); err != nil {
			return nil, fmt.Errorf("reports: recent: %w", err)
		}
		row.Source = SourceOf(source, code)
		out = append(out, row)
	}
	return out, rows.Err()
}

// Patch is the set of fields PATCH /v1/reports/{id} may change. A nil
// field is left alone.
type Patch struct {
	Title      *string `json:"title"`
	Visibility *string `json:"visibility"`
	GuildID    *int64  `json:"guild_id"`
	// LoggingCharacter is who wrote the log. The handler validates it
	// and keeps the key it makes in loggingKey for Update.
	LoggingCharacter *CharacterInput `json:"logging_character"`
	loggingKey       *string
}

// Update applies a patch and returns the report as it now stands.
func (s *Store) Update(ctx context.Context, id string, p Patch) (Report, error) {
	return scanReport(s.Pool.QueryRow(ctx,
		`update reports set
		   title = coalesce($2, title),
		   visibility = coalesce($3, visibility),
		   guild_id = coalesce($4, guild_id),
		   logging_character = coalesce($5, logging_character)
		 where id = $1 returning `+reportColumns, id, p.Title, p.Visibility, p.GuildID, p.loggingKey))
}

// SetStatus moves a report to a new status, recording the engine version
// and health the parse ended with. completedAt is stamped for the
// terminal statuses.
func (s *Store) SetStatus(ctx context.Context, id, status, engineVersion string, health json.RawMessage) error {
	var completed *time.Time
	if status == StatusComplete || status == StatusFailed {
		now := time.Now().UTC()
		completed = &now
	}
	tag, err := s.Pool.Exec(ctx,
		`update reports set status = $2,
		   engine_version = coalesce(nullif($3, ''), engine_version),
		   health = coalesce($4, health),
		   completed_at = coalesce($5, completed_at)
		 where id = $1`, id, status, engineVersion, health, completed)
	if err != nil {
		return fmt.Errorf("reports: set status %s: %w", id, err)
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// SetEngineVersion records the engine that last wrote a report's files and nothing else: a
// refresh rewrites fights under a newer engine, and the page keys every summary's url by
// this version, so leaving it would serve the old bytes from cache.
func (s *Store) SetEngineVersion(ctx context.Context, id, engineVersion string) error {
	tag, err := s.Pool.Exec(ctx, `update reports set engine_version = $2 where id = $1`, id, engineVersion)
	if err != nil {
		return fmt.Errorf("reports: set engine version %s: %w", id, err)
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// Flag marks a report as suspect, or clears the flag with an empty
// reason. A flagged report keeps its files; its rankings rows are
// removed by the caller.
func (s *Store) Flag(ctx context.Context, id, reason string) error {
	if _, err := s.Pool.Exec(ctx,
		`update reports set flagged = nullif($2, '') where id = $1`, id, reason); err != nil {
		return fmt.Errorf("reports: flag %s: %w", id, err)
	}
	return nil
}

// FlagMetricsMismatch is the flag a fight that does not verify puts on its report.
const FlagMetricsMismatch = "metrics_mismatch"

// ClearMismatchFlag lifts FlagMetricsMismatch once no fight of the report is unverified:
// the flag says a fight does not verify, and a corrected send that verifies leaves it
// saying nothing true. Any other flag stays.
func (s *Store) ClearMismatchFlag(ctx context.Context, id string) error {
	if _, err := s.Pool.Exec(ctx,
		`update reports set flagged = null
		 where id = $1 and flagged = $2
		   and not exists (select 1 from fights f where f.report_id = $1 and not f.verified)`,
		id, FlagMetricsMismatch); err != nil {
		return fmt.Errorf("reports: clear mismatch flag %s: %w", id, err)
	}
	return nil
}

// UpsertFight writes one fight. It reports created false when the row
// was already there, which is how a re-sent bundle is recognised.
func (s *Store) UpsertFight(ctx context.Context, f FightRecord) (bool, error) {
	if f.Players == nil {
		// The column is not null: a fight with nobody in it is an empty
		// list, not a missing one.
		f.Players = []string{}
	}
	if f.Group == nil {
		// Null means a fight from before the group was recorded; this one
		// was counted and nobody was in the group.
		f.Group = []string{}
	}
	tag, err := s.Pool.Exec(ctx,
		`insert into fights (report_id, fight_index, encounter_id, name, difficulty, size, kill,
		   duration_ms, start_ms, verified, players, deaths,
		   mob_deaths, group_kills, group_deaths, group_players,
		   raw_start_offset, raw_end_offset, raw_sha256, boss_health_pct)
		 values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16,
		         $17, $18, $19, $20)
		 on conflict (report_id, fight_index) do update set
		   encounter_id = excluded.encounter_id, name = excluded.name,
		   difficulty = excluded.difficulty, size = excluded.size, kill = excluded.kill,
		   duration_ms = excluded.duration_ms, start_ms = excluded.start_ms,
		   verified = excluded.verified, players = excluded.players,
		   deaths = excluded.deaths, mob_deaths = excluded.mob_deaths,
		   group_kills = excluded.group_kills, group_deaths = excluded.group_deaths,
		   group_players = excluded.group_players,
		   raw_start_offset = excluded.raw_start_offset, raw_end_offset = excluded.raw_end_offset,
		   raw_sha256 = excluded.raw_sha256, boss_health_pct = excluded.boss_health_pct,
		   uploaded_at = now()`,
		f.ReportID, f.Index, f.EncounterID, f.Name, f.Difficulty, f.Size, f.Kill,
		f.DurationMS, f.StartMS, f.Verified, f.Players, f.Deaths,
		f.MobDeaths, f.GroupKills, f.GroupDeaths, f.Group,
		f.RawStart, f.RawEnd, f.RawSHA256, f.BossHealthPct)
	if err != nil {
		return false, fmt.Errorf("reports: write fight %s/%d: %w", f.ReportID, f.Index, err)
	}
	return tag.RowsAffected() == 1, nil
}

// FightSHA reads the raw hash a fight was stored with, and whether that
// fight verified. A re-sent bundle matching both is answered 200 rather
// than written twice; a re-send matching the hash of a fight that did
// not verify is checked again rather than accepted, or an uploader
// would be told its rejected fight was fine.
func (s *Store) FightSHA(ctx context.Context, reportID string, index int) (sha []byte, verified bool, err error) {
	err = s.Pool.QueryRow(ctx,
		`select raw_sha256, verified from fights where report_id = $1 and fight_index = $2`,
		reportID, index).Scan(&sha, &verified)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, false, ErrNotFound
	}
	if err != nil {
		return nil, false, fmt.Errorf("reports: read fight %s/%d: %w", reportID, index, err)
	}
	return sha, verified, nil
}

// FightRawRange reads the byte range a fight was parsed from, which is
// what the raw-sample check re-parses. Both returns are nil for a fight
// whose bundle carried no range.
func (s *Store) FightRawRange(ctx context.Context, reportID string, index int) (*int64, *int64, error) {
	var start, end *int64
	err := s.Pool.QueryRow(ctx,
		`select raw_start_offset, raw_end_offset from fights where report_id = $1 and fight_index = $2`,
		reportID, index).Scan(&start, &end)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil, ErrNotFound
	}
	if err != nil {
		return nil, nil, fmt.Errorf("reports: read fight range %s/%d: %w", reportID, index, err)
	}
	return start, end, nil
}

// Fights lists a report's fights in order.
func (s *Store) Fights(ctx context.Context, reportID string) ([]FightEntry, error) {
	rows, err := s.Pool.Query(ctx,
		`select fight_index, encounter_id, name, difficulty, size, kill, duration_ms, start_ms,
		        verified, players, deaths, mob_deaths, group_kills, group_deaths, group_players,
		        boss_health_pct
		 from fights where report_id = $1 order by fight_index`, reportID)
	if err != nil {
		return nil, fmt.Errorf("reports: list fights %s: %w", reportID, err)
	}
	defer rows.Close()
	out := []FightEntry{}
	for rows.Next() {
		var (
			e                            FightEntry
			encounterID, difficulty, siz *int64
			startMS                      int64
			bossHealth                   *float64
		)
		if err := rows.Scan(&e.Index, &encounterID, &e.Name, &difficulty, &siz, &e.Kill,
			&e.DurationMS, &startMS, &e.Verified, &e.Players, &e.Deaths,
			&e.MobDeaths, &e.GroupKills, &e.GroupDeaths, &e.Group, &bossHealth); err != nil {
			return nil, fmt.Errorf("reports: list fights %s: %w", reportID, err)
		}
		if bossHealth != nil {
			e.BossHealthPct = *bossHealth
		}
		e.Kind = string(fight.Trash)
		if encounterID != nil {
			e.Kind, e.EncounterID = string(fight.Encounter), *encounterID
		}
		if difficulty != nil {
			e.Difficulty = *difficulty
		}
		if siz != nil {
			e.Size = *siz
		}
		e.Start = time.UnixMilli(startMS).UTC()
		e.End = e.Start.Add(time.Duration(e.DurationMS) * time.Millisecond)
		out = append(out, e)
	}
	return out, rows.Err()
}

// Players is every player seen in a report, sorted, for the page's
// source picker.
func (s *Store) Players(ctx context.Context, reportID string) ([]string, error) {
	rows, err := s.Pool.Query(ctx,
		`select distinct unnest(players) as p from fights where report_id = $1 order by p`, reportID)
	if err != nil {
		return nil, fmt.Errorf("reports: list players %s: %w", reportID, err)
	}
	defer rows.Close()
	out := []string{}
	for rows.Next() {
		var p string
		if err := rows.Scan(&p); err != nil {
			return nil, fmt.Errorf("reports: list players %s: %w", reportID, err)
		}
		out = append(out, p)
	}
	return out, rows.Err()
}

// RawChunk is one stored raw range.
type RawChunk struct {
	Start  int64
	End    int64
	SHA256 []byte
}

// PutRawChunk records a stored raw chunk. It returns stored false when
// the same offset and hash are already recorded, so a re-sent chunk is
// recognised, and ErrOverlap when the range conflicts with a different
// stored one.
func (s *Store) PutRawChunk(ctx context.Context, reportID string, c RawChunk) (bool, error) {
	var (
		existingEnd int64
		existingSHA []byte
	)
	err := s.Pool.QueryRow(ctx,
		`select end_offset, sha256 from raw_chunks where report_id = $1 and start_offset = $2`,
		reportID, c.Start).Scan(&existingEnd, &existingSHA)
	switch {
	case err == nil:
		if existingEnd == c.End && string(existingSHA) == string(c.SHA256) {
			return false, nil
		}
		return false, ErrOverlap
	case !errors.Is(err, pgx.ErrNoRows):
		return false, fmt.Errorf("reports: read raw chunk %s@%d: %w", reportID, c.Start, err)
	}
	var overlaps int
	if err := s.Pool.QueryRow(ctx,
		`select count(*) from raw_chunks
		 where report_id = $1 and start_offset < $3 and end_offset > $2`,
		reportID, c.Start, c.End).Scan(&overlaps); err != nil {
		return false, fmt.Errorf("reports: check raw overlap %s: %w", reportID, err)
	}
	if overlaps > 0 {
		return false, ErrOverlap
	}
	if _, err := s.Pool.Exec(ctx,
		`insert into raw_chunks (report_id, start_offset, end_offset, sha256) values ($1, $2, $3, $4)`,
		reportID, c.Start, c.End, c.SHA256); err != nil {
		return false, fmt.Errorf("reports: write raw chunk %s@%d: %w", reportID, c.Start, err)
	}
	return true, nil
}

// DeleteRawChunk removes the record of one raw chunk. It is how the
// ingest undoes a row whose object never reached the bucket: a chunk
// recorded but not stored would be recognised as already held and the
// retry answered without ever uploading it. Removing a chunk that is
// not there is not an error.
func (s *Store) DeleteRawChunk(ctx context.Context, reportID string, start int64) error {
	if _, err := s.Pool.Exec(ctx,
		`delete from raw_chunks where report_id = $1 and start_offset = $2`,
		reportID, start); err != nil {
		return fmt.Errorf("reports: delete raw chunk %s@%d: %w", reportID, start, err)
	}
	return nil
}

// RawChunks lists a report's stored raw ranges in offset order, for the
// raw-sample verification job.
func (s *Store) RawChunks(ctx context.Context, reportID string) ([]RawChunk, error) {
	rows, err := s.Pool.Query(ctx,
		`select start_offset, end_offset, sha256 from raw_chunks where report_id = $1 order by start_offset`,
		reportID)
	if err != nil {
		return nil, fmt.Errorf("reports: list raw chunks %s: %w", reportID, err)
	}
	defer rows.Close()
	out := []RawChunk{}
	for rows.Next() {
		var c RawChunk
		if err := rows.Scan(&c.Start, &c.End, &c.SHA256); err != nil {
			return nil, fmt.Errorf("reports: list raw chunks %s: %w", reportID, err)
		}
		out = append(out, c)
	}
	return out, rows.Err()
}

// Upload is one whole-file upload in progress.
type Upload struct {
	ID         string
	UserID     *int64
	ObjectKey  string
	R2UploadID string
	SizeBytes  int64
	Filename   string
	ReportID   *string
}

// CreateUpload records a started multipart upload.
func (s *Store) CreateUpload(ctx context.Context, u Upload) error {
	if _, err := s.Pool.Exec(ctx,
		`insert into uploads (id, user_id, object_key, r2_upload_id, size_bytes, filename)
		 values ($1, $2, $3, $4, $5, $6)`,
		u.ID, u.UserID, u.ObjectKey, u.R2UploadID, u.SizeBytes, u.Filename); err != nil {
		return fmt.Errorf("reports: create upload %s: %w", u.ID, err)
	}
	return nil
}

// Upload reads one upload.
func (s *Store) Upload(ctx context.Context, id string) (Upload, error) {
	var u Upload
	err := s.Pool.QueryRow(ctx,
		`select id, user_id, object_key, r2_upload_id, size_bytes, filename, report_id
		 from uploads where id = $1`, id).
		Scan(&u.ID, &u.UserID, &u.ObjectKey, &u.R2UploadID, &u.SizeBytes, &u.Filename, &u.ReportID)
	if errors.Is(err, pgx.ErrNoRows) {
		return Upload{}, ErrNotFound
	}
	if err != nil {
		return Upload{}, fmt.Errorf("reports: read upload %s: %w", id, err)
	}
	return u, nil
}

// FinishUpload ties an upload to the report its parse will fill in.
func (s *Store) FinishUpload(ctx context.Context, id, reportID string) error {
	if _, err := s.Pool.Exec(ctx,
		`update uploads set completed_at = now(), report_id = $2 where id = $1`, id, reportID); err != nil {
		return fmt.Errorf("reports: finish upload %s: %w", id, err)
	}
	return nil
}

// Keys is the object-key builder for a report, so callers do not have to
// import the engine's store package for one type.
func Keys(reportID string) store.Keys { return store.Keys{ReportID: reportID} }

// LastUpload is when the newest of a report's fights was written, or the report's own creation
// when it has none: the time a live report's waiting screen can say the companion last sent
// something. A re-sent fight counts, since it is the companion talking.
func (s *Store) LastUpload(ctx context.Context, reportID string) (time.Time, error) {
	var t time.Time
	err := s.Pool.QueryRow(ctx,
		`select greatest(r.created_at, coalesce((select max(f.uploaded_at) from fights f where f.report_id = r.id), r.created_at))
		   from reports r where r.id = $1`, reportID).Scan(&t)
	if errors.Is(err, pgx.ErrNoRows) {
		return time.Time{}, ErrNotFound
	}
	if err != nil {
		return time.Time{}, fmt.Errorf("reports: last upload %s: %w", reportID, err)
	}
	return t, nil
}

// Heartbeat records that the companion is still tailing the report, now. It is its own column
// because a quiet raid night uploads no fights for long stretches and the waiting screen still
// has to tell "logging" from "the companion went away".
func (s *Store) Heartbeat(ctx context.Context, reportID string) error {
	tag, err := s.Pool.Exec(ctx, `update reports set heartbeat_at = now() where id = $1`, reportID)
	if err != nil {
		return fmt.Errorf("reports: heartbeat %s: %w", reportID, err)
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// HeartbeatAt is when the companion last sent a heartbeat for the report, nil before the first.
func (s *Store) HeartbeatAt(ctx context.Context, reportID string) (*time.Time, error) {
	var t *time.Time
	err := s.Pool.QueryRow(ctx, `select heartbeat_at from reports where id = $1`, reportID).Scan(&t)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, fmt.Errorf("reports: read heartbeat %s: %w", reportID, err)
	}
	return t, nil
}

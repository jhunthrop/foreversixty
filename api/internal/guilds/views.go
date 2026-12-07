// api/internal/guilds/views.go
//
// First-party guild view counts (plan 2026-12-06-guild-analytics-and-previews, task 1): one row
// per guild, UTC day, source ("page" for the guild page, "card" for a recruiting card scrolled
// into view) and viewer. A viewer is sha256(day salt || account id, or IP and user agent); the
// salt is one random value per UTC day kept apart from the rows and deleted the day after, so a
// stored hash cannot be traced back once the day is over. No third party sees any of it.
package guilds

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/jackc/pgx/v5"

	"github.com/jhunthrop/foreversixty/api/internal/raidspec"
)

// View sources.
const (
	ViewSourcePage = "page"
	ViewSourceCard = "card"
)

// viewRetentionDays is how long view rows are kept before the daily purge.
const viewRetentionDays = 400

// viewSaltBytes is the day salt's length.
const viewSaltBytes = 32

// validViewSource reports whether source is one the beacon may send.
func validViewSource(source string) bool {
	return source == ViewSourcePage || source == ViewSourceCard
}

// ViewIn is one accepted beacon, its viewer still unhashed: the account id when signed in, else
// the client's IP and user agent.
type ViewIn struct {
	GuildID int64
	Source  string
	// UserID is the signed-in account, 0 when signed out.
	UserID int64
	// CharacterKey is the character the signed-in viewer has selected; "" uses their main.
	CharacterKey  string
	IP, UserAgent string
	At            time.Time
}

// viewerIdentity is the unhashed viewer: the account when signed in, else IP and user agent.
func (v ViewIn) viewerIdentity() string {
	if v.UserID > 0 {
		return "u:" + strconv.FormatInt(v.UserID, 10)
	}
	return "a:" + v.IP + "|" + v.UserAgent
}

// viewerHash is sha256(salt || identity) in hex.
func viewerHash(salt []byte, identity string) string {
	h := sha256.New()
	h.Write(salt)
	h.Write([]byte(identity))
	return hex.EncodeToString(h.Sum(nil))
}

// utcDay is t's UTC calendar day at midnight.
func utcDay(t time.Time) time.Time {
	y, m, d := t.UTC().Date()
	return time.Date(y, m, d, 0, 0, 0, 0, time.UTC)
}

// saltCache keeps today's salt in memory so a beacon reads the database once a day per instance.
type saltCache struct {
	mu   sync.Mutex
	day  time.Time
	salt []byte
}

// viewSalt is day's salt, created on first use. Every instance reads the same row, so the same
// viewer hashes the same everywhere on one day.
func (s *Store) viewSalt(ctx context.Context, day time.Time) ([]byte, error) {
	s.salts.mu.Lock()
	defer s.salts.mu.Unlock()
	if s.salts.day.Equal(day) && s.salts.salt != nil {
		return s.salts.salt, nil
	}
	fresh := make([]byte, viewSaltBytes)
	if _, err := rand.Read(fresh); err != nil {
		return nil, fmt.Errorf("guilds: view salt: %w", err)
	}
	var salt []byte
	err := s.Pool.QueryRow(ctx, `
		with ins as (
		  insert into guild_view_salts (day, salt) values ($1, $2) on conflict (day) do nothing returning salt
		)
		select salt from ins union all select salt from guild_view_salts where day = $1 limit 1`,
		day, fresh).Scan(&salt)
	if err != nil {
		return nil, fmt.Errorf("guilds: view salt: %w", err)
	}
	s.salts.day, s.salts.salt = day, salt
	return salt, nil
}

// viewerCharacter is the signed-in viewer's class slug and spec key: the character they
// selected when they own it, else their main. Both nil when neither resolves.
func (s *Store) viewerCharacter(ctx context.Context, userID int64, key string) (class, spec *string, err error) {
	var rawClass, rawSpec *string
	var role string
	err = s.Pool.QueryRow(ctx, `
		select lower(coalesce(nullif(c.class, ''), fm.class)), nullif(fm.spec, ''), coalesce(fm.role, '')
		from characters c
		left join lateral (`+newestEvidenceFight("c.key")+`) fm on true
		where c.user_id = $1
		  and c.key = coalesce(
		    (select key from characters where key = nullif($2, '') and user_id = $1),
		    (select main_character_key from users where id = $1))`,
		userID, key).Scan(&rawClass, &rawSpec, &role)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, nil, nil
		}
		return nil, nil, fmt.Errorf("guilds: viewer character: %w", err)
	}
	return rawClass, specKeyOf(rawClass, rawSpec, role), nil
}

// specKeyOf is the catalogue key of a spec word (a key already, or a name within the class).
func specKeyOf(class, spec *string, role string) *string {
	if spec == nil {
		return nil
	}
	word := strings.TrimSpace(*spec)
	if sp, ok := raidspec.ByKey(word); ok {
		return &sp.Key
	}
	if class == nil {
		return nil
	}
	if sp, ok := raidspec.Resolve(*class, word, role); ok {
		return &sp.Key
	}
	return nil
}

// RecordView stores one view; a second view by the same viewer, guild, day and source changes
// nothing, and a view of a guild that does not exist is dropped.
func (s *Store) RecordView(ctx context.Context, v ViewIn) error {
	day := utcDay(v.At)
	salt, err := s.viewSalt(ctx, day)
	if err != nil {
		return err
	}
	var class, spec *string
	if v.UserID > 0 {
		if class, spec, err = s.viewerCharacter(ctx, v.UserID, v.CharacterKey); err != nil {
			return err
		}
	}
	_, err = s.Pool.Exec(ctx, `
		insert into guild_views (guild_id, day, source, viewer, class, spec)
		select $1, $2, $3, $4, $5, $6 where exists (select 1 from guilds where id = $1)
		on conflict do nothing`,
		v.GuildID, day, v.Source, viewerHash(salt, v.viewerIdentity()), class, spec)
	if err != nil {
		return fmt.Errorf("guilds: record view: %w", err)
	}
	return nil
}

// PurgeViews drops view rows older than the retention and every salt older than at's day: the
// daily job's half of the privacy rule.
func (s *Store) PurgeViews(ctx context.Context, at time.Time) (rows int64, err error) {
	day := utcDay(at)
	tag, err := s.Pool.Exec(ctx, `delete from guild_views where day < $1`, day.AddDate(0, 0, -viewRetentionDays))
	if err != nil {
		return 0, fmt.Errorf("guilds: purge views: %w", err)
	}
	if _, err := s.Pool.Exec(ctx, `delete from guild_view_salts where day < $1`, day); err != nil {
		return 0, fmt.Errorf("guilds: purge view salts: %w", err)
	}
	return tag.RowsAffected(), nil
}

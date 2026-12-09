package guilds

// The raid post's header image (dark ledger, design/mocks/discord/dark-ledger raid-header): GET
// /v1/guilds/{id}/raids/{raid}/header.png?v= draws the guild, the zone, its size and the start
// over the guild's own header (level I and up) or the cave painting.
//
// A raid is members only, but Discord's media proxy fetches the image without a session, so
// the URL is a capability: v hashes everything the image shows together with the raid's
// creation instant (microseconds), which nobody outside the guild knows. A wrong or stale v
// is a 404. The image under one v never changes, so it caches for a year.

import (
	"context"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"image"
	"net/http"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/card"
	"github.com/jhunthrop/foreversixty/api/internal/copygen"
	"github.com/jhunthrop/foreversixty/api/internal/textfmt"
	"golang.org/x/image/webp"
)

// raidHeaderVersionChars is how much of the SHA-256 hex the v parameter carries.
const raidHeaderVersionChars = 32

// raidHeaderFacts is everything one raid header draws, plus the raid's identity for the hash.
type raidHeaderFacts struct {
	GuildName string    `json:"g"`
	Where     string    `json:"w"`
	Faction   string    `json:"f"`
	ZoneName  string    `json:"z"`
	Size      int       `json:"n"`
	StartsAt  time.Time `json:"s"`
	Timezone  string    `json:"t"`
	HeaderKey string    `json:"h"`
	CrestKey  string    `json:"c"`
	RaidID    int64     `json:"r"`
	CreatedAt time.Time `json:"a"`
}

// raidHeaderFactsOf is a raid's header facts in its guild's terms; the guild's own header only
// from HeaderMinLevel.
func raidHeaderFactsOf(g Guild, r Raid, timezone string) raidHeaderFacts {
	f := raidHeaderFacts{
		GuildName: g.Name, Where: whereLabel(g.Region, g.Ruleset), ZoneName: zoneOf(r.Zone).Name,
		StartsAt: r.StartsAt.UTC(), Timezone: timezone, RaidID: r.ID, CreatedAt: r.CreatedAt.UTC(),
	}
	if g.Faction != nil {
		f.Faction = *g.Faction
	}
	if size := zoneOf(r.Zone).Size; size != nil {
		f.Size = *size
	}
	if g.SupportLevel >= HeaderMinLevel && g.HeaderKey != nil {
		f.HeaderKey = *g.HeaderKey
	}
	if g.CrestKey != nil {
		f.CrestKey = *g.CrestKey
	}
	return f
}

// version is the v that names this header: the facts' hash.
func (f raidHeaderFacts) version() string {
	raw, err := json.Marshal(f)
	if err != nil {
		panic(fmt.Sprintf("guilds: raid header facts: %v", err)) // plain fields never fail
	}
	sum := sha256.Sum256(raw)
	return hex.EncodeToString(sum[:])[:raidHeaderVersionChars]
}

// raidHeaderURL is the served URL of a raid's header image.
func raidHeaderURL(apiBaseURL string, guildID int64, f raidHeaderFacts) string {
	return fmt.Sprintf("%s/v1/guilds/%d/raids/%d/header.png?v=%s", apiBaseURL, guildID, f.RaidID, f.version())
}

// when is the size and the start in the guild's clock: "40-man · Sat 19 Dec, 7 pm CST"; the
// start alone for a zone with no size (an event).
func (f raidHeaderFacts) when() string {
	at := textfmt.RaidWhen(f.StartsAt, textfmt.Location(f.Timezone))
	if f.Size == 0 {
		return at
	}
	return copygen.Fill(copygen.DiscordRaidHeaderSize, "{n}", fmt.Sprint(f.Size)) + " · " + at
}

// input is the card's input with the guild's art and crest, either nil for the defaults.
func (f raidHeaderFacts) input(art, crest image.Image) card.RaidHeaderInput {
	return card.RaidHeaderInput{Kicker: f.GuildName + " · " + f.Where, Title: f.ZoneName, When: f.when(),
		Faction: f.Faction, Art: art, Crest: crest}
}

// raidHeaderURLFor is the header URL raid posts carry, empty (no image) when the raid cannot be
// read; the post goes out without it rather than not at all.
func (s *Service) raidHeaderURLFor(ctx context.Context, g Guild, raidID int64, timezone string) string {
	raid, ok, err := s.Store.GetRaid(ctx, g.ID, raidID)
	if err != nil || !ok {
		s.logger().Warn("guilds", "op", "raid_header_url", "guild_id", g.ID, "raid", raidID, "found", ok, "err", err)
		return ""
	}
	return raidHeaderURL(s.Store.APIBaseURL, g.ID, raidHeaderFactsOf(g, raid, timezone))
}

// raidHeader is GET /v1/guilds/{id}/raids/{raid}/header.png?v=.
func (s *Service) raidHeader(w http.ResponseWriter, r *http.Request) {
	guildID, okGuild := guildIDFrom(r)
	raidID, okRaid := raidIDFrom(r)
	if !okGuild || !okRaid {
		writeGuildNotFound(w, r)
		return
	}
	facts, err := s.raidHeaderFacts(r.Context(), guildID, raidID)
	if errors.Is(err, ErrNotFound) || (err == nil && !sameVersion(r.URL.Query().Get("v"), facts.version())) {
		writeGuildNotFound(w, r)
		return
	}
	if err != nil {
		s.fail(w, r, "raid_header", err, "could not draw that raid's header just now")
		return
	}
	body, err := card.RenderRaidHeader(facts.input(s.storedImage(r.Context(), facts.HeaderKey),
		s.storedImage(r.Context(), facts.CrestKey)))
	if err != nil {
		s.fail(w, r, "raid_header", err, "could not draw that raid's header just now")
		return
	}
	w.Header().Set("Cache-Control", crestCacheControl)
	w.Header().Set("Content-Type", "image/png")
	_, _ = w.Write(body)
}

// raidHeaderFacts reads one raid's header facts; ErrNotFound for no such guild or raid.
func (s *Service) raidHeaderFacts(ctx context.Context, guildID, raidID int64) (raidHeaderFacts, error) {
	g, err := s.Store.getGuild(ctx, guildID)
	if err != nil {
		return raidHeaderFacts{}, err
	}
	raid, ok, err := s.Store.GetRaid(ctx, guildID, raidID)
	if err != nil {
		return raidHeaderFacts{}, err
	}
	if !ok {
		return raidHeaderFacts{}, ErrNotFound
	}
	tz, err := s.Store.GuildRaidTimezone(ctx, guildID)
	if err != nil {
		return raidHeaderFacts{}, err
	}
	return raidHeaderFactsOf(g, raid, tz), nil
}

// storedImage is a stored guild image decoded, nil (the default art) for no key, no object
// store or an object that will not load or decode; the miss is logged.
func (s *Service) storedImage(ctx context.Context, key string) image.Image {
	if key == "" || s.R2 == nil {
		return nil
	}
	body, err := s.R2.Get(ctx, key)
	if err != nil {
		s.logger().Warn("guilds", "op", "raid_header_art", "key", key, "err", err)
		return nil
	}
	defer func() { _ = body.Close() }()
	img, err := webp.Decode(body)
	if err != nil {
		s.logger().Warn("guilds", "op", "raid_header_art", "key", key, "err", err)
		return nil
	}
	return img
}

// sameVersion compares a requested v with the right one in constant time.
func sameVersion(got, want string) bool {
	return subtle.ConstantTimeCompare([]byte(got), []byte(want)) == 1
}

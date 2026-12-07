// api/internal/guilds/og_image.go
//
// A supported guild's own link preview (plan 2026-12-06-guild-analytics-and-previews, task 3):
// GET /v1/guilds/{id}/og.png?v= draws card.RenderGuild for a level II or III guild and the site's
// brand card for any other, cached at the edge for a day. The guild page's og:image carries v,
// PreviewFacts.Version, a hash of everything the image shows, so a rename, a level change, a new
// header or crest, progression or recruiting needs all reach a fresh URL.
package guilds

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"image"
	"io"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"golang.org/x/image/webp"

	"github.com/jhunthrop/foreversixty/api/internal/card"
	"github.com/jhunthrop/foreversixty/api/internal/character"
	"github.com/jhunthrop/foreversixty/api/internal/copygen"
	"github.com/jhunthrop/foreversixty/api/internal/httpx"
	"github.com/jhunthrop/foreversixty/api/internal/sheet"
)

const (
	// ogCacheSeconds is a day at the edge and in the unfurlers.
	ogCacheSeconds = 24 * 60 * 60
	// ogVersionChars is how much of the facts' hash the URL's v carries.
	ogVersionChars = 12
	// ogNeedsMost is the most wanted lines the preview names before "and N more".
	ogNeedsMost = 3
)

// PreviewFacts is everything a guild's link preview draws.
type PreviewFacts struct {
	ID              int64
	Name            string
	Region, Ruleset string
	Faction         *string
	Level           int
	CrestKey        *string
	// HeaderKey is the guild's header image (guilds.header_key, added by the header-image
	// lane); nil draws the cave art. Not read until that column lands.
	HeaderKey   *string
	Progression string
	// Recruiting is the needs line, "" when the guild is not recruiting.
	Recruiting string
}

// Custom reports whether the guild's level earns its own preview.
func (p PreviewFacts) Custom() bool { return p.Level >= AnalyticsLevel }

// Version is the hash of everything the image shows, for the image URL's v.
func (p PreviewFacts) Version() string {
	raw, _ := json.Marshal([]any{p.Name, p.Region, p.Ruleset, p.Faction, p.Level, p.CrestKey,
		p.HeaderKey, p.Progression, p.Recruiting})
	sum := sha256.Sum256(raw)
	return hex.EncodeToString(sum[:])[:ogVersionChars]
}

// Where is the region and ruleset as the preview says them: "US Normal".
func (p PreviewFacts) Where() string {
	label, ok := rulesetLabels[p.Ruleset]
	if !ok {
		label = p.Ruleset
	}
	return strings.ToUpper(p.Region) + " " + label
}

// rulesetLabels are the rulesets in the site's words (copygen, web lib/characters.ts RULESETS).
var rulesetLabels = map[string]string{
	character.RulesetNormal:   copygen.AccountRulesetNormal,
	character.RulesetPvP:      copygen.AccountRulesetPvp,
	character.RulesetRP:       copygen.AccountRulesetRp,
	character.RulesetHardcore: copygen.AccountRulesetHardcore,
}

// PreviewFacts reads guildID's preview facts (public progression only, as a stranger sees it).
func (s *Store) PreviewFacts(ctx context.Context, guildID int64) (PreviewFacts, error) {
	p := PreviewFacts{ID: guildID}
	var open bool
	var wanted []byte
	err := s.Pool.QueryRow(ctx, `
		select name, region, ruleset, faction, support_level, crest_key, recruit_open, recruit_wanted
		from guilds where id = $1`, guildID).
		Scan(&p.Name, &p.Region, &p.Ruleset, &p.Faction, &p.Level, &p.CrestKey, &open, &wanted)
	if errors.Is(err, pgx.ErrNoRows) {
		return p, ErrNotFound
	}
	if err != nil {
		return p, fmt.Errorf("guilds: preview facts: %w", err)
	}
	down, err := s.tierDown(ctx, guildID, countedReports(false))
	if err != nil {
		return p, err
	}
	p.Progression = progressionLine(down)
	if open {
		var list []WantedEntry
		if err := json.Unmarshal(wanted, &list); err != nil {
			return p, fmt.Errorf("guilds: preview wanted: %w", err)
		}
		p.Recruiting = recruitingLine(describeWanted(list))
	}
	return p, nil
}

// progressionLine is "4/10 bosses down, First tier"; "" before the first kill.
func progressionLine(down int) string {
	if down == 0 {
		return ""
	}
	return fmt.Sprintf("%d/%d bosses down, %s", down, len(lootBosses), tierName)
}

// recruitingLine is "Recruiting Holy Priest, Fury Warrior and 2 more", or "Recruiting" alone.
func recruitingLine(wanted []WantedEntry) string {
	if len(wanted) == 0 {
		return "Recruiting"
	}
	names := make([]string, 0, ogNeedsMost)
	for i, w := range wanted {
		if i == ogNeedsMost {
			break
		}
		names = append(names, wantedName(w))
	}
	line := "Recruiting " + strings.Join(names, ", ")
	if more := len(wanted) - len(names); more > 0 {
		line += " and " + strconv.Itoa(more) + " more"
	}
	return line
}

// ogImage is GET /v1/guilds/{id}/og.png: public, like the guild page it previews.
func (s *Service) ogImage(w http.ResponseWriter, r *http.Request) {
	guildID, ok := guildIDFrom(r)
	if !ok {
		writeGuildNotFound(w, r)
		return
	}
	facts, err := s.Store.PreviewFacts(r.Context(), guildID)
	if errors.Is(err, ErrNotFound) {
		writeGuildNotFound(w, r)
		return
	}
	if err != nil {
		s.fail(w, r, "og_image", err, "could not draw that guild's preview just now")
		return
	}
	body := card.Fallback()
	if facts.Custom() {
		if drawn, err := card.RenderGuild(s.previewInput(r.Context(), facts)); err == nil {
			body = drawn
		} else {
			s.logger().Warn("guilds", "op", "og_image", "guild", guildID, "err", err)
		}
	}
	httpx.CachePublic(w, ogCacheSeconds*time.Second, 0)
	w.Header().Set("Content-Type", "image/png")
	_, _ = w.Write(body)
}

// previewInput is the card's input: the crest and header from the object store when there is
// one, else the faction mark and the cave art.
func (s *Service) previewInput(ctx context.Context, p PreviewFacts) card.GuildInput {
	in := card.GuildInput{Name: p.Name, Where: p.Where(), Progression: p.Progression,
		Recruiting: p.Recruiting, Level: p.Level}
	in.Mark = s.objectImage(ctx, p.CrestKey)
	if in.Mark == nil && p.Faction != nil {
		in.Mark, _ = sheet.FactionMark(*p.Faction)
	}
	in.Header = s.objectImage(ctx, p.HeaderKey)
	return in
}

// objectImage decodes the WebP at key, nil when there is none or it cannot be read (the card
// then draws its own fallback, and the miss is logged).
func (s *Service) objectImage(ctx context.Context, key *string) image.Image {
	if key == nil || s.R2 == nil {
		return nil
	}
	rc, err := s.R2.Get(ctx, *key)
	if err != nil {
		s.logger().Warn("guilds", "op", "og_image_object", "key", *key, "err", err)
		return nil
	}
	defer rc.Close()
	raw, err := io.ReadAll(rc)
	if err != nil {
		s.logger().Warn("guilds", "op", "og_image_object", "key", *key, "err", err)
		return nil
	}
	img, err := webp.Decode(bytes.NewReader(raw))
	if err != nil {
		s.logger().Warn("guilds", "op", "og_image_object", "key", *key, "err", err)
		return nil
	}
	return img
}

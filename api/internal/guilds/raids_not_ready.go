// api/internal/guilds/raids_not_ready.go
//
// raid.not_ready (top bar spec, section 9 item 10): a day before a planned raid, with raid.short,
// the officers hear which signed raiders are not raid-ready by the Readiness page's own rules
// (web/src/lib/guild/readiness-view.ts readinessLists with upgrades off), in its own words.
package guilds

import (
	"context"
	"fmt"
	"strings"

	"github.com/jhunthrop/foreversixty/api/internal/events"
	"github.com/jhunthrop/foreversixty/api/internal/notify"
)

// notReadyNamed is how many raiders raid.not_ready's body names before "and {n} more".
const notReadyNamed = 3

// notReadyCopy is the words of raid.not_ready; the shortfalls are the Readiness page's.
var notReadyCopy = struct {
	Title, Lacks, More, Separator, ListSeparator                                  string
	NoExport, NothingShared, Enchants, NoFlask, NoFood, ConsumablesShort, Talents string
	NotAttuned                                                                    string
}{
	Title:            "%s: %d not raid-ready",
	Lacks:            ": %s",
	More:             "and %d more",
	Separator:        " · ",
	ListSeparator:    ", ",
	NoExport:         "no export yet",
	NothingShared:    "nothing shared",
	Enchants:         "%d enchant%s missing",
	NoFlask:          "no flask or elixir",
	NoFood:           "no food",
	ConsumablesShort: "consumables short",
	Talents:          "%d talent point%s unspent",
	NotAttuned:       "not attuned",
}

// readinessPagePath is the guild page open on its Readiness tab (the site routes guild tabs by
// hash; there is no /readiness page).
func readinessPagePath(g Guild) string { return GuildPagePath(g) + "#readiness" }

// notReadyRaider is a signed raider short of something, in the board's order.
type notReadyRaider struct {
	name, class string
	lacks       []string
}

// boardShortfalls is what a board row lacks in the page's words (readinessShortfalls with
// upgrades off); attunement is whether the raid's zone asks for one.
func boardShortfalls(r ReadinessRow, attunement bool) []string {
	if r.NoExport {
		return []string{notReadyCopy.NoExport}
	}
	var out []string
	if n := len(r.Enchants.MissingSlots); r.Enchants.Checked && n > 0 {
		out = append(out, fmt.Sprintf(notReadyCopy.Enchants, n, plural(n)))
	}
	out = append(out, bagShortfalls(r)...)
	if n := r.TalentPointsUnspent; n > 0 {
		out = append(out, fmt.Sprintf(notReadyCopy.Talents, n, plural(n)))
	}
	if attunement && r.Attuned != nil && !*r.Attuned {
		out = append(out, notReadyCopy.NotAttuned)
	}
	return out
}

// bagShortfalls names the missing flask and food when the export says, else "consumables
// short" when the board graded the bags short.
func bagShortfalls(r ReadinessRow) []string {
	var lacks []string
	if ff := r.FlaskFood; ff != nil {
		if !ff.FlaskOrElixir {
			lacks = append(lacks, notReadyCopy.NoFlask)
		}
		if !ff.Food {
			lacks = append(lacks, notReadyCopy.NoFood)
		}
	}
	if len(lacks) == 0 && r.Consumables.State == consumablesShort {
		lacks = append(lacks, notReadyCopy.ConsumablesShort)
	}
	return lacks
}

// anyCheckRead is whether the board read anything for the row (readiness-view.ts anyCheckRead).
func anyCheckRead(r ReadinessRow) bool {
	return r.GearGap != nil || r.Enchants.Checked || r.Consumables.State != consumablesUnknown || r.TalentPointsRead
}

// notReadyRaiders is the page's short list: each graded row with a shortfall, or with nothing
// read ("nothing shared"), in the board's worst-first order.
func notReadyRaiders(rows []ReadinessRow, attunement bool) []notReadyRaider {
	var out []notReadyRaider
	for _, r := range rows {
		if leveling(r.Level) {
			continue
		}
		lacks := boardShortfalls(r, attunement)
		if len(lacks) == 0 && !anyCheckRead(r) {
			lacks = []string{notReadyCopy.NothingShared}
		}
		if len(lacks) > 0 {
			out = append(out, notReadyRaider{name: r.Name, class: r.Class, lacks: lacks})
		}
	}
	return out
}

// notReadyEvent tells g's officers who is not ready for the raid p: "Onyxia's Lair: 4 not
// raid-ready", the body naming the first three ("Kraggor: no food · ... · and 1 more").
func notReadyEvent(g Guild, p notify.RaidPosted, raiders []notReadyRaider) events.Event {
	e := raidEvent(events.RaidNotReady, g.ID, p, raidKey(events.RaidNotReady, p),
		events.Audience{Kind: events.ToGuildOfficers, GuildID: g.ID})
	e.Title = fmt.Sprintf(notReadyCopy.Title, zoneName(p), len(raiders))
	e.WebLink = readinessPagePath(g)
	for i, r := range raiders {
		if i == notReadyNamed {
			e.Segments = append(e.Segments, events.Text(notReadyCopy.Separator+fmt.Sprintf(notReadyCopy.More, len(raiders)-i)))
			break
		}
		if i > 0 {
			e.Segments = append(e.Segments, events.Text(notReadyCopy.Separator))
		}
		e.Segments = append(e.Segments, events.Name(r.name, r.class),
			events.Text(fmt.Sprintf(notReadyCopy.Lacks, strings.Join(r.lacks, notReadyCopy.ListSeparator))))
	}
	e.Body = events.SegmentsText(e.Segments)
	return e
}

// notReadyEvents is raid.not_ready for the raid when a signed raider is not ready; none
// otherwise, or when the board cannot be read (logged).
func (s *Service) notReadyEvents(ctx context.Context, guildID int64, p notify.RaidPosted) []events.Event {
	g, err := s.Store.getGuild(ctx, guildID)
	if err != nil {
		s.logger().Error("guilds", "op", "event_not_ready", "raid_id", p.RaidID, "err", err)
		return nil
	}
	raid, found, err := s.Store.GetRaid(ctx, guildID, p.RaidID)
	if err != nil || !found {
		s.logger().Error("guilds", "op", "event_not_ready", "raid_id", p.RaidID, "found", found, "err", err)
		return nil
	}
	view, err := s.Store.Readiness(ctx, guildID, true, &raid)
	if err != nil {
		s.logger().Error("guilds", "op", "event_not_ready", "raid_id", p.RaidID, "err", err)
		return nil
	}
	raiders := notReadyRaiders(view.Rows, view.Raid != nil && view.Raid.Attunement)
	if len(raiders) == 0 {
		return nil
	}
	return []events.Event{notReadyEvent(g, p, raiders)}
}

package lfg

import (
	"context"
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/guilds"
)

// fakeParses answers a fixed best parse per character and records the keys it was asked for.
type fakeParses struct {
	best  map[string]guilds.BestParse
	asked []string
}

func (f *fakeParses) BestParsesOf(_ context.Context, keys []string) (map[string]guilds.BestParse, error) {
	f.asked = append(f.asked, keys...)
	return f.best, nil
}

func TestDirectoryCardsCarryTheBestParse(t *testing.T) {
	h := newHarness(t)
	owner := h.user("")
	parsed := h.character(owner, "solenne", "priest")
	unparsed := h.character(owner, "tessaly", "priest")
	h.list(owner, parsed, healer())
	h.list(owner, unparsed, healer())
	pct := 91.0
	fake := &fakeParses{best: map[string]guilds.BestParse{parsed: {Metric: "hps", Value: 465, Percentile: &pct,
		Encounter: "Onyxia", ReportID: "r1", FightIndex: 4}}}
	h.svc.Parses = fake

	got := h.directoryPage("", 0)
	if got.Total != 2 || len(fake.asked) != 2 {
		t.Fatalf("total %d, asked %v", got.Total, fake.asked)
	}
	for _, p := range got.Players {
		switch p.Character.Key {
		case parsed:
			if p.BestParse == nil || p.BestParse.Encounter != "Onyxia" || *p.BestParse.Percentile != 91 {
				t.Fatalf("parsed card: %+v", p.BestParse)
			}
		case unparsed:
			if p.BestParse != nil {
				t.Fatalf("unparsed card carries a parse: %+v", p.BestParse)
			}
		}
	}
}

func TestDirectoryWithoutAParseReaderOmitsParses(t *testing.T) {
	h := newHarness(t)
	owner := h.user("")
	h.list(owner, h.character(owner, "solenne", "priest"), healer())
	if got := h.directoryPage("", 0); got.Total != 1 || got.Players[0].BestParse != nil {
		t.Fatalf("players: %+v", got.Players)
	}
}

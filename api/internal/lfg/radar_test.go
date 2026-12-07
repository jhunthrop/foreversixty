package lfg

import (
	"context"
	"fmt"
	"sync"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/guilds"
	"github.com/jhunthrop/foreversixty/api/internal/schedule"
)

type fakePoster struct {
	mu    sync.Mutex
	posts map[int64][]RadarPost
}

func (f *fakePoster) PostRadar(_ context.Context, guildID int64, p RadarPost) (string, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	if f.posts == nil {
		f.posts = map[int64][]RadarPost{}
	}
	f.posts[guildID] = append(f.posts[guildID], p)
	return guilds.OutcomeSent, nil
}

func (h *harness) radar(p *fakePoster) *Radar {
	return &Radar{Store: h.svc.Store, Poster: p, PublicBaseURL: "https://foreversixty.gg", Now: func() time.Time { return h.now }}
}

// players lists n healers who raid Wednesday evening in Chicago.
func (h *harness) players(n int) []string {
	keys := make([]string, n)
	for i := range n {
		u := h.user("")
		keys[i] = h.character(u, fmt.Sprintf("healer%02d", i), "priest")
		h.list(u, keys[i], healer())
	}
	return keys
}

func (h *harness) runRadar(r *Radar) RadarResult {
	h.t.Helper()
	res, err := r.Run(context.Background())
	if err != nil {
		h.t.Fatal(err)
	}
	return res
}

func TestRadarCapsByLevel(t *testing.T) {
	h := newHarness(t)
	h.players(12)
	g0, g1, g2, g3 := h.guild("Zero", 0, 0), h.guild("One", 1, 0), h.guild("Two", 2, 0), h.guild("Three", 3, 0)
	p := &fakePoster{}
	h.runRadar(h.radar(p))
	for g, want := range map[int64]int{g0: 0, g1: 0, g2: 5, g3: 10} {
		if got := len(p.posts[g]); got != want {
			t.Errorf("guild %d: %d posts, want %d", g, got, want)
		}
	}
}

func TestRadarRunTwiceSameDaySendsNothingNew(t *testing.T) {
	h := newHarness(t)
	h.players(8)
	g := h.guild("Two", 2, 0)
	p := &fakePoster{}
	h.runRadar(h.radar(p))
	h.runRadar(h.radar(p))
	if got := len(p.posts[g]); got != 5 {
		t.Fatalf("two runs: %d posts, want 5", got)
	}
}

func TestRadarNeverRepeatsInside30Days(t *testing.T) {
	h := newHarness(t)
	h.players(5)
	g := h.guild("Two", 2, 0)
	p := &fakePoster{}
	h.runRadar(h.radar(p))
	h.now = h.now.Add(24 * time.Hour)
	h.runRadar(h.radar(p))
	if got := len(p.posts[g]); got != 5 {
		t.Fatalf("next day: %d posts, want the same 5", got)
	}
}

func TestRadarStopsWhenTheLevelDrops(t *testing.T) {
	h := newHarness(t)
	h.players(6)
	g := h.guild("Two", 2, 0)
	p := &fakePoster{}
	h.runRadar(h.radar(p))
	h.exec(`update guilds set support_level = 1 where id = $1`, g)
	h.now = h.now.Add(24 * time.Hour)
	h.runRadar(h.radar(p))
	if got := len(p.posts[g]); got != 5 {
		t.Fatalf("after dropping to level I: %d posts, want 5", got)
	}
}

func TestRadarSendsBestMatchesFirst(t *testing.T) {
	h := newHarness(t)
	// A guild wanting holy priests on Wednesday 20:00 to 23:00 Chicago.
	g := h.guild("Two", 2, 0)
	h.exec(`update guilds set raid_timezone = 'America/Chicago',
		recruit_wanted = '[{"class":"priest","spec":"priest-holy","note":""}]',
		recruit_schedule = '[{"day":3,"start":"20:00","end":"23:00"}]' where id = $1`, g)
	// A holy priest who shares one hour; a druid the wanted list never takes.
	short := h.user("")
	shortKey := h.character(short, "shortnight", "priest")
	in := healer()
	in.Availability = []schedule.Slot{{Day: 3, Start: "22:00", End: "23:00"}}
	h.list(short, shortKey, in)
	// Thursday 01:00 to 05:00 UTC is Wednesday evening in Chicago: crosses midnight in UTC.
	late := h.user("")
	lateKey := h.character(late, "fullnight", "priest")
	in = healer()
	in.Timezone = "UTC"
	in.Availability = []schedule.Slot{{Day: 4, Start: "01:00", End: "05:00"}}
	h.list(late, lateKey, in)
	druid := h.user("")
	h.list(druid, h.character(druid, "bark", "druid"), Input{Role: "healer", Timezone: "UTC"})
	p := &fakePoster{}
	h.runRadar(h.radar(p))
	got := p.posts[g]
	if len(got) != 2 || got[0].Name != "fullnight" || got[1].Name != "shortnight" {
		t.Fatalf("posts: %+v", got)
	}
	if got[0].Availability != "Wed 19:00 to 23:00" || got[0].SpecClass != "Holy Priest" {
		t.Fatalf("card: %+v", got[0])
	}
}

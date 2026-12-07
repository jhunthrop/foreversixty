package guilds

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/auth"
)

// seedVerifiedMember seeds a verified guild character with its export and derived membership.
func seedVerifiedMember(t *testing.T, h *httpHarness, guildID, userID int64, slug, rank string) string {
	t.Helper()
	key := "us/hardcore/" + slug
	seedCharacter(t, h.pool, guildID, userID, key, rank, true)
	seedExport(t, h.pool, userID, key, "us", "hardcore", slug)
	recomputeMembership(t, h.pool, guildID, userID)
	return key
}

func (h *httpHarness) roster(guildID, viewerID int64) map[string]RosterRow {
	h.t.Helper()
	h.actor = auth.Actor{UserID: viewerID, Role: "user", Method: "session"}
	res := h.do(http.MethodGet, fmt.Sprintf("/v1/guilds/%d/home", guildID), "")
	var view HomeView
	h.data(res, &view)
	byKey := map[string]RosterRow{}
	for _, row := range view.Roster {
		byKey[row.CharacterKey] = row
	}
	return byKey
}

func TestRosterSupporterIsFalseWithoutAService(t *testing.T) {
	h := newHTTPHarness(t)
	gid := seedGuild(t, h.pool, "Forever")
	leader := seedUser(t, h.pool, "nosvc-leader@example.com")
	key := seedVerifiedMember(t, h, gid, leader, "nosvcleader", "leader")
	if h.roster(gid, leader)[key].Supporter {
		t.Error("a nil Supporters must read as false")
	}
}

// countingSupporters records every ask and the accounts in it; err, when set, fails each ask.
type countingSupporters struct {
	asks  int
	asked []int64
	err   error
}

func (c *countingSupporters) SupportersAmong(_ context.Context, userIDs []int64) (map[int64]bool, error) {
	c.asks++
	c.asked = append(c.asked, userIDs...)
	out := map[int64]bool{}
	for _, id := range userIDs {
		out[id] = c.err == nil
	}
	return out, c.err
}

func TestRosterAsksOncePerRoster(t *testing.T) {
	h := newHTTPHarness(t)
	counter := &countingSupporters{}
	h.svc.Supporters = counter
	gid := seedGuild(t, h.pool, "Forever")
	leader := seedUser(t, h.pool, "once-leader@example.com")
	member := seedUser(t, h.pool, "once-member@example.com")
	seedVerifiedMember(t, h, gid, leader, "onceleader", "leader")
	seedVerifiedMember(t, h, gid, member, "oncemember", "member")
	seedCharacter(t, h.pool, gid, member, "us/hardcore/oncealt", "member", true)
	seedExport(t, h.pool, member, "us/hardcore/oncealt", "us", "hardcore", "oncealt")

	rows := h.roster(gid, leader)
	if len(rows) != 3 {
		t.Fatalf("roster has %d rows, want 3", len(rows))
	}
	if counter.asks != 1 || len(counter.asked) != 2 {
		t.Errorf("SupportersAmong asked %d times for %v, want one ask for the 2 distinct accounts", counter.asks, counter.asked)
	}
}

func TestRosterSurvivesASupporterError(t *testing.T) {
	h := newHTTPHarness(t)
	h.svc.Supporters = &countingSupporters{err: errors.New("entitlements down")}
	gid := seedGuild(t, h.pool, "Forever")
	leader := seedUser(t, h.pool, "err-leader@example.com")
	key := seedVerifiedMember(t, h, gid, leader, "errleader", "leader")
	if h.roster(gid, leader)[key].Supporter {
		t.Error("a SupportersAmong error must read as false")
	}
}

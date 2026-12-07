package guilds

import (
	"fmt"
	"net/http"
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/auth"
)

// awardFixture is a verified member of the given rank in a guild with no plan, and a target
// character to award to.
func awardFixture(t *testing.T, name, rank string) (*httpHarness, int64, string) {
	t.Helper()
	h := newHTTPHarness(t)
	gid := seedGuild(t, h.pool, name)
	target := fmt.Sprintf("us/hardcore/gatetarget%d", gid)
	seedHunterCharacter(t, h, gid, fmt.Sprintf("gate-target-%d@example.com", gid), target, 21524)
	actor := seedUser(t, h.pool, fmt.Sprintf("gate-actor-%d@example.com", gid))
	seedVerifiedMember(t, h, gid, actor, fmt.Sprintf("gateactor%d", gid), rank)
	h.actor = auth.Actor{UserID: actor, Role: "user", Method: "session"}
	return h, gid, target
}

func awardBody(target string) string {
	return fmt.Sprintf(`{"encounter_id":1084,"item_id":16963,"character_key":%q}`, target)
}

// TestCouncilAwardWithoutAPlan: every guild has loot council; an officer awards with no plan.
func TestCouncilAwardWithoutAPlan(t *testing.T) {
	h, gid, target := awardFixture(t, "NoPlanAward", "officer")
	res := h.do(http.MethodPost, fmt.Sprintf("/v1/guilds/%d/loot/awards", gid), awardBody(target))
	res.Body.Close()
	if res.StatusCode != http.StatusOK {
		t.Fatalf("award = %d, want 200", res.StatusCode)
	}
}

// TestCouncilAwardMemberStillRefused: the officer check stays.
func TestCouncilAwardMemberStillRefused(t *testing.T) {
	h, gid, target := awardFixture(t, "MemberAward", "member")
	res := h.do(http.MethodPost, fmt.Sprintf("/v1/guilds/%d/loot/awards", gid), awardBody(target))
	defer res.Body.Close()
	if res.StatusCode != http.StatusForbidden {
		t.Fatalf("award = %d, want 403", res.StatusCode)
	}
}

// TestHome_ToolFlagsFollowTheOfficerRank: the deprecated viewer flags are true exactly for officers.
func TestHome_ToolFlagsFollowTheOfficerRank(t *testing.T) {
	for _, tc := range []struct {
		rank string
		want bool
	}{{"officer", true}, {"member", false}} {
		t.Run(tc.rank, func(t *testing.T) {
			h, gid, _ := awardFixture(t, "Flag "+tc.rank, tc.rank)
			var view HomeView
			h.data(h.do(http.MethodGet, fmt.Sprintf("/v1/guilds/%d/home", gid), ""), &view)
			if view.Viewer.RaidGuildTools != tc.want || view.Viewer.OfficerTools != tc.want {
				t.Fatalf("raid_guild_tools=%v officer_tools=%v, want %v", view.Viewer.RaidGuildTools, view.Viewer.OfficerTools, tc.want)
			}
		})
	}
}

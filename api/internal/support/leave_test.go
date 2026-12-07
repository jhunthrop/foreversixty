package support

import (
	"fmt"
	"slices"
	"testing"
)

func TestLeavingStopsRenewalButCountsUntilThePeriodEnds(t *testing.T) {
	h := newHarness(t)
	g, u := h.guild("Caffeine"), h.user()
	h.member(g, u, "us/normal/bow")
	h.member(g, u, "us/normal/bowalt")
	h.support(g, u, "us/normal/bow", 3, "sub_1")

	// The supporting character leaves; the account's other character stays, which does not save it.
	h.exec(`delete from guild_characters where character_key = 'us/normal/bow'`)
	h.svc.GuildLeft(t.Context(), g)
	if !h.gw.subs["sub_1"].CancelAtPeriodEnd {
		t.Fatal("renewal not stopped")
	}
	row, _, _ := h.svc.Store.RowBySubscription(t.Context(), "sub_1")
	if !row.CancelAtPeriodEnd || row.Status != StatusActive {
		t.Fatalf("row = %+v", row)
	}
	if _, level := h.level(g); level != 1 {
		t.Fatalf("level before the period ends = %d", level)
	}
	// A second sweep does nothing more.
	h.svc.GuildLeft(t.Context(), g)
	if h.gw.cancels != 1 {
		t.Fatalf("cancels = %d", h.gw.cancels)
	}
}

func TestStayingMembersAreLeftAlone(t *testing.T) {
	h := newHarness(t)
	g, u := h.guild("Caffeine"), h.user()
	h.member(g, u, "us/normal/bow")
	h.support(g, u, "us/normal/bow", 3, "sub_1")
	if err := h.svc.SweepLeavers(t.Context(), 0); err != nil {
		t.Fatal(err)
	}
	if h.gw.cancels != 0 {
		t.Fatal("a staying member was cancelled")
	}
}

func TestSupporterRoleFollowsSupport(t *testing.T) {
	h := newHarness(t)
	g, u := h.guild("Caffeine"), h.user()
	h.member(g, u, "us/normal/bow")
	h.exec(`update guilds set supporter_discord_role_id = '123456789012345678' where id = $1`, g)
	h.support(g, u, "us/normal/bow", 1, "sub_1")
	grant := fmt.Sprintf("grant %d %d 123456789012345678", g, u)
	if !slices.Equal(h.roles.calls, []string{grant}) {
		t.Fatalf("calls = %v", h.roles.calls)
	}
	// A change that keeps support counted does not grant again.
	if _, err := h.svc.ChangeBoosts(t.Context(), g, u, 2); err != nil {
		t.Fatal(err)
	}
	if len(h.roles.calls) != 1 {
		t.Fatalf("calls = %v", h.roles.calls)
	}
	sub := h.gw.subs["sub_1"]
	sub.Status = StatusCanceled
	h.gw.set(sub)
	if err := h.svc.SyncSubscription(t.Context(), "sub_1"); err != nil {
		t.Fatal(err)
	}
	remove := fmt.Sprintf("remove %d %d 123456789012345678", g, u)
	if !slices.Equal(h.roles.calls, []string{grant, remove}) {
		t.Fatalf("calls = %v", h.roles.calls)
	}
}

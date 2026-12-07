package support

import (
	"slices"
	"testing"
	"time"
)

func TestANewSupportQueuesOneThanksAndTheRoster(t *testing.T) {
	h := newHarness(t)
	g, a, b := h.guild("Caffeine"), h.user(), h.user()
	h.member(g, a, "us/normal/bow")
	h.member(g, b, "us/normal/smoke")
	h.support(g, a, "us/normal/bow", 3, "sub_a")
	ctx := t.Context()
	since := time.Now().Add(-7 * 24 * time.Hour)

	thanks, err := h.svc.Store.Thanks(ctx, []string{"us/normal/bow", "us/normal/smoke"}, since)
	if err != nil || len(thanks) != 1 || thanks[0].CharacterKey != "us/normal/bow" || thanks[0].Boosts != 3 || thanks[0].GuildName != "Caffeine" {
		t.Fatalf("thanks = %+v, %v", thanks, err)
	}
	// A change of boosts is not a new support.
	if _, err := h.svc.ChangeBoosts(ctx, g, a, 4); err != nil {
		t.Fatal(err)
	}
	again, _ := h.svc.Store.Thanks(ctx, []string{"us/normal/bow"}, since)
	if len(again) != 1 || again[0].ID != thanks[0].ID {
		t.Fatalf("again = %+v", again)
	}
	// Outside the window: none.
	if late, _ := h.svc.Store.Thanks(ctx, []string{"us/normal/bow"}, time.Now().Add(time.Hour)); len(late) != 0 {
		t.Fatalf("late = %+v", late)
	}

	rosters, err := h.svc.Store.Rosters(ctx, []string{"us/normal/smoke"})
	if err != nil || len(rosters) != 1 || rosters[0].Level != 1 || !slices.Equal(rosters[0].Supporters, []string{"us/normal/bow"}) {
		t.Fatalf("rosters = %+v, %v", rosters, err)
	}
}

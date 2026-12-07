package support

import (
	"testing"
	"time"
)

func TestReconcileReadsStripeAndEndsLapsedRows(t *testing.T) {
	h := newHarness(t)
	g, a, b := h.guild("Caffeine"), h.user(), h.user()
	h.member(g, a, "us/normal/bow")
	h.member(g, b, "us/normal/smoke")
	h.support(g, a, "us/normal/bow", 5, "sub_a")
	h.support(g, b, "us/normal/smoke", 3, "sub_b")
	// A missed webhook: Stripe now says 2 boosts for a.
	sub := h.gw.subs["sub_a"]
	sub.Quantity = 2
	h.gw.set(sub)
	// b cancelled and its period passed, but Stripe's end never arrived.
	subB := h.gw.subs["sub_b"]
	subB.CancelAtPeriodEnd = true
	subB.CurrentPeriodEnd = h.now.Add(-time.Hour)
	h.gw.set(subB)

	res, err := h.svc.Reconcile(t.Context())
	if err != nil {
		t.Fatal(err)
	}
	if res.Synced != 2 || res.Ended != 1 || res.Guilds != 1 {
		t.Fatalf("result = %+v", res)
	}
	if boosts, level := h.level(g); boosts != 2 || level != 0 {
		t.Fatalf("after = %d, %d", boosts, level)
	}
}

func TestReconcileEndsARowStripeNoLongerHas(t *testing.T) {
	h := newHarness(t)
	g, u := h.guild("Caffeine"), h.user()
	h.member(g, u, "us/normal/bow")
	h.support(g, u, "us/normal/bow", 3, "sub_a")
	delete(h.gw.subs, "sub_a")
	if _, err := h.svc.Reconcile(t.Context()); err != nil {
		t.Fatal(err)
	}
	if _, level := h.level(g); level != 0 {
		t.Fatalf("level = %d", level)
	}
}

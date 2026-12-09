package support

import (
	"encoding/json"
	"fmt"
	"net/http"
	"slices"
	"strings"
	"testing"
)

func TestCheckoutRefusesACharacterNotInTheGuild(t *testing.T) {
	h := newHarness(t)
	g, other := h.guild("Caffeine"), h.guild("Elsewhere")
	u := h.user()
	h.member(other, u, "us/normal/bow")
	w := h.call("POST", fmt.Sprintf("/v1/guilds/%d/support/checkout", g), u, map[string]any{"character_key": "us/normal/bow", "boosts": 1})
	if w.Code != http.StatusForbidden || !strings.Contains(w.Body.String(), "not_member") {
		t.Fatalf("non-member = %d %s", w.Code, w.Body)
	}
	// Another account's character in the guild is not yours to support with.
	owner := h.user()
	h.member(g, owner, "us/normal/smoke")
	w = h.call("POST", fmt.Sprintf("/v1/guilds/%d/support/checkout", g), u, map[string]any{"character_key": "us/normal/smoke", "boosts": 1})
	if w.Code != http.StatusForbidden {
		t.Fatalf("someone else's character = %d %s", w.Code, w.Body)
	}
}

func TestCheckoutRefusesBoostsOutOfRange(t *testing.T) {
	h := newHarness(t)
	g, u := h.guild("Caffeine"), h.user()
	h.member(g, u, "us/normal/bow")
	for _, n := range []int{0, 11} {
		w := h.call("POST", fmt.Sprintf("/v1/guilds/%d/support/checkout", g), u, map[string]any{"character_key": "us/normal/bow", "boosts": n})
		if w.Code != http.StatusUnprocessableEntity || !strings.Contains(w.Body.String(), `"boosts"`) {
			t.Fatalf("boosts %d = %d %s", n, w.Code, w.Body)
		}
	}
}

func TestCheckoutSessionCarriesManagedPaymentsInputsAndMetadata(t *testing.T) {
	h := newHarness(t)
	g, u := h.guild("Caffeine"), h.user()
	h.member(g, u, "us/normal/bow")
	w := h.call("POST", fmt.Sprintf("/v1/guilds/%d/support/checkout", g), u,
		map[string]any{"character_key": "us/normal/bow", "boosts": 3, "code": "bow1"})
	if w.Code != http.StatusOK || !strings.Contains(w.Body.String(), "checkout.stripe.test") {
		t.Fatalf("checkout = %d %s", w.Code, w.Body)
	}
	p := h.gw.sessions[0]
	if p.PriceID != "price_boost" || p.Boosts != 3 || p.MaxBoosts != 10 || p.CustomerID != fmt.Sprintf("cus_%d", u) {
		t.Fatalf("params = %+v", p)
	}
	if p.Metadata["guild_id"] != fmt.Sprint(g) || p.Metadata["user_id"] != fmt.Sprint(u) ||
		p.Metadata["character_key"] != "us/normal/bow" || p.Metadata["code"] != "BOW1" || p.Metadata["kind"] != "guild_support" {
		t.Fatalf("metadata = %v", p.Metadata)
	}
	if p.SuccessURL != "https://foreversixty.gg/guild/us/normal/caffeine#support?thanks=1" || p.IdempotencyKey == "" {
		t.Fatalf("urls = %s %q", p.SuccessURL, p.IdempotencyKey)
	}
	// An unknown code is refused by name.
	w = h.call("POST", fmt.Sprintf("/v1/guilds/%d/support/checkout", g), u,
		map[string]any{"character_key": "us/normal/bow", "boosts": 3, "code": "NOPE1"})
	if w.Code != http.StatusUnprocessableEntity || !strings.Contains(w.Body.String(), `"code"`) {
		t.Fatalf("bad code = %d %s", w.Code, w.Body)
	}
}

func TestSecondCheckoutIsAlreadySupporting(t *testing.T) {
	h := newHarness(t)
	g, u := h.guild("Caffeine"), h.user()
	h.member(g, u, "us/normal/bow")
	h.support(g, u, "us/normal/bow", 2, "sub_1")
	w := h.call("POST", fmt.Sprintf("/v1/guilds/%d/support/checkout", g), u, map[string]any{"character_key": "us/normal/bow", "boosts": 1})
	if w.Code != http.StatusConflict || !strings.Contains(w.Body.String(), "already_supporting") {
		t.Fatalf("second checkout = %d %s", w.Code, w.Body)
	}
	if len(h.gw.sessions) != 1 {
		t.Fatalf("sessions = %d", len(h.gw.sessions))
	}
}

func TestChangeBoostsRecomputesTheLevel(t *testing.T) {
	h := newHarness(t)
	g, u := h.guild("Caffeine"), h.user()
	h.member(g, u, "us/normal/bow")
	h.support(g, u, "us/normal/bow", 5, "sub_1")
	if boosts, level := h.level(g); boosts != 5 || level != 2 {
		t.Fatalf("after checkout = %d, %d", boosts, level)
	}
	w := h.call("PATCH", fmt.Sprintf("/v1/guilds/%d/support", g), u, map[string]any{"boosts": 2})
	if w.Code != http.StatusOK {
		t.Fatalf("patch = %d %s", w.Code, w.Body)
	}
	if boosts, level := h.level(g); boosts != 2 || level != 0 {
		t.Fatalf("after 5 to 2 = %d, %d", boosts, level)
	}
	var body struct {
		Data View `json:"data"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &body); err != nil {
		t.Fatal(err)
	}
	if body.Data.Mine == nil || body.Data.Mine.Boosts != 2 || body.Data.Next == nil || body.Data.Next.BoostsNeeded != 1 {
		t.Fatalf("view = %+v", body.Data)
	}
	if h.call("PATCH", fmt.Sprintf("/v1/guilds/%d/support", g), u, map[string]any{"boosts": 11}).Code != http.StatusUnprocessableEntity {
		t.Fatal("11 boosts accepted")
	}
}

func TestCancelKeepsTheLevelUntilThePeriodEnds(t *testing.T) {
	h := newHarness(t)
	g, u := h.guild("Caffeine"), h.user()
	h.member(g, u, "us/normal/bow")
	h.support(g, u, "us/normal/bow", 3, "sub_1")
	w := h.call("DELETE", fmt.Sprintf("/v1/guilds/%d/support", g), u, nil)
	if w.Code != http.StatusOK || !strings.Contains(w.Body.String(), `"cancel_at_period_end":true`) {
		t.Fatalf("delete = %d %s", w.Code, w.Body)
	}
	if _, level := h.level(g); level != 1 {
		t.Fatalf("level after cancel = %d", level)
	}
	// Stripe ends it at the period's end.
	sub := h.gw.subs["sub_1"]
	sub.Status = StatusCanceled
	h.gw.set(sub)
	if err := h.svc.SyncSubscription(t.Context(), "sub_1"); err != nil {
		t.Fatal(err)
	}
	if _, level := h.level(g); level != 0 {
		t.Fatalf("level after the period = %d", level)
	}
	if h.call("DELETE", fmt.Sprintf("/v1/guilds/%d/support", g), u, nil).Code != http.StatusNotFound {
		t.Fatal("cancel without support")
	}
}

func TestViewIsPublicAndListsSupporters(t *testing.T) {
	h := newHarness(t)
	g, u := h.guild("Caffeine"), h.user()
	h.member(g, u, "us/normal/bow")
	h.support(g, u, "us/normal/bow", 6, "sub_1")
	w := h.call("GET", fmt.Sprintf("/v1/guilds/%d/support", g), 0, nil)
	var body struct {
		Data View `json:"data"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &body); err != nil {
		t.Fatal(err)
	}
	v := body.Data
	if v.Level != 2 || v.Boosts != 6 || v.Next == nil || v.Next.Level != 3 || v.Next.BoostsNeeded != 4 || v.Mine != nil ||
		len(v.Supporters) != 1 || v.Supporters[0].Boosts != 6 || v.Supporters[0].Level != 2 || v.PriceCents != 350 || len(v.Perks["all"]) == 0 {
		t.Fatalf("view = %+v", v)
	}
	if h.call("GET", "/v1/guilds/999999/support", 0, nil).Code != http.StatusNotFound {
		t.Fatal("no such guild")
	}
}

func TestOverrideHoldsTheLevel(t *testing.T) {
	h := newHarness(t)
	g := h.guild("Caffeine")
	h.exec(`update guilds set support_level_override = 3 where id = $1`, g)
	if err := h.svc.Recompute(t.Context(), g); err != nil {
		t.Fatal(err)
	}
	if _, level := h.level(g); level != 3 {
		t.Fatalf("level = %d", level)
	}
}

func TestDiscordRoleIsForOfficers(t *testing.T) {
	h := newHarness(t)
	g, officer, member := h.guild("Caffeine"), h.user(), h.user()
	h.svc.Standing = fakeStanding{officers: map[int64]bool{officer: true}}
	path := fmt.Sprintf("/v1/guilds/%d/support/discord-role", g)
	if w := h.call("PUT", path, member, map[string]any{"role_id": "123456789012345678"}); w.Code != http.StatusForbidden {
		t.Fatalf("member = %d", w.Code)
	}
	if w := h.call("PUT", path, officer, map[string]any{"role_id": "nope"}); w.Code != http.StatusUnprocessableEntity {
		t.Fatalf("bad id = %d", w.Code)
	}
	if w := h.call("PUT", path, officer, map[string]any{"role_id": "123456789012345678"}); w.Code != http.StatusOK {
		t.Fatalf("officer = %d %s", w.Code, w.Body)
	}
	// Setting the role gives it the Supporter seal as its icon.
	if want := fmt.Sprintf("icon %d 123456789012345678", g); !slices.Contains(h.roles.calls, want) {
		t.Fatalf("calls = %v, want %q", h.roles.calls, want)
	}
}

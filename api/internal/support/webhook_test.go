package support

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	stripe "github.com/stripe/stripe-go/v82"
	"github.com/stripe/stripe-go/v82/webhook"
)

// deliver posts one event, signed with secret, and answers the status.
func (h *harness) deliver(id, typ string, object any, secret string) int {
	h.t.Helper()
	raw, err := json.Marshal(object)
	if err != nil {
		h.t.Fatal(err)
	}
	payload, err := json.Marshal(map[string]any{
		"id": id, "object": "event", "type": typ, "api_version": stripe.APIVersion,
		"data": map[string]json.RawMessage{"object": raw},
	})
	if err != nil {
		h.t.Fatal(err)
	}
	signed := webhook.GenerateTestSignedPayload(&webhook.UnsignedPayload{Payload: payload, Secret: secret, Timestamp: time.Now()})
	r := httptest.NewRequest("POST", WebhookPath, bytes.NewReader(signed.Payload))
	r.Header.Set("Stripe-Signature", signed.Header)
	w := httptest.NewRecorder()
	h.mux.ServeHTTP(w, r)
	return w.Code
}

// stripeSub makes a guild support subscription in the fake Stripe.
func (h *harness) stripeSub(id string, guildID, userID int64, key string, boosts int, code string) Subscription {
	ref := Ref{GuildID: guildID, UserID: userID, CharacterKey: key, Code: code}
	sub := Subscription{ID: id, CustomerID: fmt.Sprintf("cus_%d", userID), Status: StatusActive, Quantity: boosts,
		CurrentPeriodEnd: h.now.Add(30 * 24 * time.Hour), Metadata: ref.metadata()}
	h.gw.set(sub)
	return sub
}

func TestWebhookOutOfOrderEndsInStripesState(t *testing.T) {
	h := newHarness(t)
	g, u := h.guild("Caffeine"), h.user()
	h.member(g, u, "us/normal/bow")
	sub := h.stripeSub("sub_1", g, u, "us/normal/bow", 5, "BOW1")
	// updated arrives first, then the checkout.
	if c := h.deliver("evt_1", "customer.subscription.updated", map[string]any{"id": "sub_1"}, testSecret); c != http.StatusOK {
		t.Fatalf("updated = %d", c)
	}
	session := map[string]any{"id": "cs_1", "mode": "subscription", "subscription": "sub_1", "metadata": sub.Metadata}
	if c := h.deliver("evt_2", "checkout.session.completed", session, testSecret); c != http.StatusOK {
		t.Fatalf("completed = %d", c)
	}
	row, ok, err := h.svc.Store.RowBySubscription(t.Context(), "sub_1")
	if err != nil || !ok || row.Boosts != 5 || row.Status != StatusActive || row.CharacterKey != "us/normal/bow" {
		t.Fatalf("row = %+v %v %v", row, ok, err)
	}
	if _, level := h.level(g); level != 2 {
		t.Fatalf("level = %d", level)
	}
	if len(h.creators.redeemed) != 1 || h.creators.redeemed[0] != fmt.Sprintf("%d:BOW1", u) {
		t.Fatalf("redeemed = %v", h.creators.redeemed)
	}
}

func TestWebhookReplayedEventIsANoOp(t *testing.T) {
	h := newHarness(t)
	g, u := h.guild("Caffeine"), h.user()
	h.member(g, u, "us/normal/bow")
	h.stripeSub("sub_1", g, u, "us/normal/bow", 3, "")
	invoice := map[string]any{"id": "in_1", "parent": map[string]any{"subscription_details": map[string]any{"subscription": "sub_1"}}}
	for range 2 {
		if c := h.deliver("evt_paid", "invoice.paid", invoice, testSecret); c != http.StatusOK {
			t.Fatalf("paid = %d", c)
		}
	}
	if len(h.creators.invoices) != 1 || h.creators.invoices[0] != fmt.Sprintf("%d:in_1", u) {
		t.Fatalf("invoices = %v", h.creators.invoices)
	}
}

func TestWebhookDeletedDropsTheLevel(t *testing.T) {
	h := newHarness(t)
	g, a, b := h.guild("Caffeine"), h.user(), h.user()
	h.member(g, a, "us/normal/bow")
	h.member(g, b, "us/normal/smoke")
	h.stripeSub("sub_a", g, a, "us/normal/bow", 4, "")
	h.stripeSub("sub_b", g, b, "us/normal/smoke", 1, "")
	h.deliver("evt_a", "customer.subscription.created", map[string]any{"id": "sub_a"}, testSecret)
	h.deliver("evt_b", "customer.subscription.created", map[string]any{"id": "sub_b"}, testSecret)
	if boosts, level := h.level(g); boosts != 5 || level != 2 {
		t.Fatalf("before = %d, %d", boosts, level)
	}
	sub := h.gw.subs["sub_b"]
	sub.Status = StatusCanceled
	h.gw.set(sub)
	h.deliver("evt_c", "customer.subscription.deleted", map[string]any{"id": "sub_b"}, testSecret)
	if boosts, level := h.level(g); boosts != 4 || level != 1 {
		t.Fatalf("after = %d, %d", boosts, level)
	}
}

func TestWebhookRefundCallsTheCreatorsHook(t *testing.T) {
	h := newHarness(t)
	if c := h.deliver("evt_r", "charge.refunded", map[string]any{"id": "ch_1"}, testSecret); c != http.StatusOK {
		t.Fatalf("refund = %d", c)
	}
	if len(h.creators.refunds) != 1 || h.creators.refunds[0] != "ch_1" {
		t.Fatalf("refunds = %v", h.creators.refunds)
	}
}

func TestWebhookBadSignatureIs400(t *testing.T) {
	h := newHarness(t)
	if c := h.deliver("evt_x", "invoice.paid", map[string]any{"id": "in_1"}, "whsec_wrong"); c != http.StatusBadRequest {
		t.Fatalf("bad signature = %d", c)
	}
}

func TestDuplicateSubscriptionNeverCounts(t *testing.T) {
	h := newHarness(t)
	g, u := h.guild("Caffeine"), h.user()
	h.member(g, u, "us/normal/bow")
	h.stripeSub("sub_1", g, u, "us/normal/bow", 3, "")
	h.stripeSub("sub_2", g, u, "us/normal/bow", 10, "")
	h.deliver("evt_1", "customer.subscription.created", map[string]any{"id": "sub_1"}, testSecret)
	h.deliver("evt_2", "customer.subscription.created", map[string]any{"id": "sub_2"}, testSecret)
	if boosts, _ := h.level(g); boosts != 3 {
		t.Fatalf("boosts = %d", boosts)
	}
	if !h.gw.subs["sub_2"].CancelAtPeriodEnd {
		t.Fatal("duplicate still renews")
	}
}

func TestOtherSubscriptionsAreIgnored(t *testing.T) {
	h := newHarness(t)
	h.gw.set(Subscription{ID: "sub_other", Status: StatusActive, Quantity: 1, Metadata: map[string]string{}})
	if c := h.deliver("evt_o", "customer.subscription.updated", map[string]any{"id": "sub_other"}, testSecret); c != http.StatusOK {
		t.Fatalf("other = %d", c)
	}
	if _, ok, _ := h.svc.Store.RowBySubscription(t.Context(), "sub_other"); ok {
		t.Fatal("stored a subscription that is not support")
	}
}

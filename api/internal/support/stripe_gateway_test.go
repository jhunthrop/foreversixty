package support

import (
	"testing"
	"time"
)

func TestCheckoutSessionParamsTurnOnManagedPayments(t *testing.T) {
	meta := map[string]string{"kind": kindValue, "guild_id": "4"}
	p := checkoutSessionParams(CheckoutParams{CustomerID: "cus_1", PriceID: "price_1", Boosts: 3, MaxBoosts: 10,
		SuccessURL: "https://x/s", CancelURL: "https://x/c", Metadata: meta, IdempotencyKey: "k"}, time.Unix(0, 0))
	if p.Extra == nil || p.Extra.Get("managed_payments[enabled]") != "true" {
		t.Fatalf("managed payments not on: %+v", p.Extra)
	}
	item := p.LineItems[0]
	if *item.Price != "price_1" || *item.Quantity != 3 || !*item.AdjustableQuantity.Enabled ||
		*item.AdjustableQuantity.Minimum != 1 || *item.AdjustableQuantity.Maximum != 10 {
		t.Fatalf("line item = %+v", item)
	}
	if p.SubscriptionData.Metadata["guild_id"] != "4" || p.Metadata["kind"] != kindValue || *p.Mode != "subscription" {
		t.Fatal("metadata missing")
	}
	if p.IdempotencyKey == nil || *p.IdempotencyKey != "k" {
		t.Fatal("idempotency key missing")
	}
}

package support

import (
	"context"
	"errors"
	"time"
)

// Metadata keys every support Checkout Session and subscription carries, so a webhook (or the
// reconcile) can rebuild the row from Stripe alone.
const (
	metaGuild     = "guild_id"
	metaUser      = "user_id"
	metaCharacter = "character_key"
	metaCode      = "code"
	// metaKind marks the subscription as guild support, so another product's events never land here.
	metaKind  = "kind"
	kindValue = "guild_support"
)

// CheckoutParams is one support Checkout Session: the customer, the price and boosts, where
// Stripe sends the player back, the metadata both the session and the subscription carry, and
// the idempotency key that folds a double click into one session.
type CheckoutParams struct {
	CustomerID     string
	PriceID        string
	Boosts         int
	MaxBoosts      int
	SuccessURL     string
	CancelURL      string
	Metadata       map[string]string
	IdempotencyKey string
}

// Subscription is what support reads of a Stripe subscription.
type Subscription struct {
	ID                string
	CustomerID        string
	Status            string
	Quantity          int
	CurrentPeriodEnd  time.Time
	CancelAtPeriodEnd bool
	Metadata          map[string]string
}

// ErrNoSubscription is Stripe's answer for a subscription id it does not know.
var ErrNoSubscription = errors.New("support: no such subscription")

// Gateway is every Stripe call support makes. StripeGateway is the real one; tests use a fake.
// No method creates a subscription: Managed Payments allows that only through Checkout.
type Gateway interface {
	// CreateCustomer makes the account's Customer, idempotent per account.
	CreateCustomer(ctx context.Context, userID int64) (string, error)
	// CreateCheckout makes a subscription Checkout Session with Managed Payments and answers its URL.
	CreateCheckout(ctx context.Context, p CheckoutParams) (string, error)
	// Subscription reads one subscription (ErrNoSubscription when Stripe has none).
	Subscription(ctx context.Context, id string) (Subscription, error)
	// SetQuantity changes the boosts with proration and clears a pending cancel.
	SetQuantity(ctx context.Context, id string, quantity int) (Subscription, error)
	// CancelAtPeriodEnd stops renewal; the subscription ends when the paid period does.
	CancelAtPeriodEnd(ctx context.Context, id string) (Subscription, error)
}

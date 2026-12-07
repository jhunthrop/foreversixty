package support

import (
	"context"
	"errors"
	"fmt"
	"time"

	stripe "github.com/stripe/stripe-go/v82"
)

// checkoutLifetime is how long a support Checkout page stays valid: Stripe's shortest.
const checkoutLifetime = 30 * time.Minute

// StripeGateway is the real Gateway on stripe-go's client. It reaches Stripe on every call
// (test or live by the key) and is never built in a test.
type StripeGateway struct {
	client *stripe.Client
}

// NewStripeGateway builds the gateway on secretKey.
func NewStripeGateway(secretKey string) *StripeGateway {
	return &StripeGateway{client: stripe.NewClient(secretKey)}
}

// CreateCustomer makes the account's Customer. The idempotency key is the account's, so two
// checkouts racing for an account with no Customer make one.
func (g *StripeGateway) CreateCustomer(ctx context.Context, userID int64) (string, error) {
	params := &stripe.CustomerCreateParams{Metadata: map[string]string{metaUser: fmt.Sprint(userID)}}
	params.SetIdempotencyKey(fmt.Sprintf("fs-support-customer-%d", userID))
	c, err := g.client.V1Customers.Create(ctx, params)
	if err != nil {
		return "", fmt.Errorf("support: create customer: %w", err)
	}
	return c.ID, nil
}

// CreateCheckout makes the subscription Checkout Session: Managed Payments on, the boosts
// adjustable from 1 to the maximum, the metadata on both session and subscription.
func (g *StripeGateway) CreateCheckout(ctx context.Context, p CheckoutParams) (string, error) {
	sess, err := g.client.V1CheckoutSessions.Create(ctx, checkoutSessionParams(p, time.Now()))
	if err != nil {
		return "", fmt.Errorf("support: create checkout: %w", err)
	}
	return sess.URL, nil
}

// checkoutSessionParams is the Checkout Session request for p, expiring checkoutLifetime after now.
func checkoutSessionParams(p CheckoutParams, now time.Time) *stripe.CheckoutSessionCreateParams {
	params := &stripe.CheckoutSessionCreateParams{
		Mode:     stripe.String(string(stripe.CheckoutSessionModeSubscription)),
		Customer: stripe.String(p.CustomerID),
		Metadata: p.Metadata,
		LineItems: []*stripe.CheckoutSessionCreateLineItemParams{{
			Price:    stripe.String(p.PriceID),
			Quantity: stripe.Int64(int64(p.Boosts)),
			AdjustableQuantity: &stripe.CheckoutSessionCreateLineItemAdjustableQuantityParams{
				Enabled: stripe.Bool(true), Minimum: stripe.Int64(1), Maximum: stripe.Int64(int64(p.MaxBoosts)),
			},
		}},
		SubscriptionData: &stripe.CheckoutSessionCreateSubscriptionDataParams{Metadata: p.Metadata},
		ExpiresAt:        stripe.Int64(now.Add(checkoutLifetime).Unix()),
		SuccessURL:       stripe.String(p.SuccessURL),
		CancelURL:        stripe.String(p.CancelURL),
	}
	// stripe-go v82.5 has no field for it yet; verified in test mode 2026-12-06.
	params.AddExtra("managed_payments[enabled]", "true")
	if p.IdempotencyKey != "" {
		params.SetIdempotencyKey(p.IdempotencyKey)
	}
	return params
}

// Subscription reads one subscription.
func (g *StripeGateway) Subscription(ctx context.Context, id string) (Subscription, error) {
	sub, err := g.client.V1Subscriptions.Retrieve(ctx, id, nil)
	if err != nil {
		return Subscription{}, wrapMissing(id, err)
	}
	return fromStripe(sub), nil
}

// SetQuantity changes the one item's quantity with proration and clears a pending cancel.
func (g *StripeGateway) SetQuantity(ctx context.Context, id string, quantity int) (Subscription, error) {
	sub, err := g.client.V1Subscriptions.Retrieve(ctx, id, nil)
	if err != nil {
		return Subscription{}, wrapMissing(id, err)
	}
	if sub.Items == nil || len(sub.Items.Data) == 0 {
		return Subscription{}, fmt.Errorf("support: subscription %s has no item", id)
	}
	updated, err := g.client.V1Subscriptions.Update(ctx, id, &stripe.SubscriptionUpdateParams{
		Items: []*stripe.SubscriptionUpdateItemParams{{
			ID: stripe.String(sub.Items.Data[0].ID), Quantity: stripe.Int64(int64(quantity)),
		}},
		ProrationBehavior: stripe.String("create_prorations"),
		CancelAtPeriodEnd: stripe.Bool(false),
	})
	if err != nil {
		return Subscription{}, fmt.Errorf("support: set quantity %s: %w", id, err)
	}
	return fromStripe(updated), nil
}

// CancelAtPeriodEnd stops renewal.
func (g *StripeGateway) CancelAtPeriodEnd(ctx context.Context, id string) (Subscription, error) {
	updated, err := g.client.V1Subscriptions.Update(ctx, id, &stripe.SubscriptionUpdateParams{
		CancelAtPeriodEnd: stripe.Bool(true),
	})
	if err != nil {
		return Subscription{}, wrapMissing(id, err)
	}
	return fromStripe(updated), nil
}

// fromStripe is the subscription as support reads it: the first item's quantity and period end
// (API 2025-08-27.basil keeps the period on the item).
func fromStripe(sub *stripe.Subscription) Subscription {
	out := Subscription{
		ID: sub.ID, Status: string(sub.Status), CancelAtPeriodEnd: sub.CancelAtPeriodEnd, Metadata: sub.Metadata,
	}
	if sub.Customer != nil {
		out.CustomerID = sub.Customer.ID
	}
	if sub.Items != nil && len(sub.Items.Data) > 0 {
		item := sub.Items.Data[0]
		out.Quantity = int(item.Quantity)
		if item.CurrentPeriodEnd > 0 {
			out.CurrentPeriodEnd = time.Unix(item.CurrentPeriodEnd, 0).UTC()
		}
	}
	return out
}

// wrapMissing marks Stripe's resource_missing as ErrNoSubscription.
func wrapMissing(id string, err error) error {
	var se *stripe.Error
	if errors.As(err, &se) && se.Code == stripe.ErrorCodeResourceMissing {
		return fmt.Errorf("support: subscription %s: %w: %w", id, ErrNoSubscription, err)
	}
	return fmt.Errorf("support: subscription %s: %w", id, err)
}

var _ Gateway = (*StripeGateway)(nil)

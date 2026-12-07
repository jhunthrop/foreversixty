package support

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"time"

	stripe "github.com/stripe/stripe-go/v82"
	"github.com/stripe/stripe-go/v82/webhook"

	"github.com/jhunthrop/foreversixty/api/internal/httpx"
)

// maxWebhookBody bounds one event's JSON.
const maxWebhookBody = 256 << 10

// webhookWorkTimeout bounds one delivery's work once it no longer follows the request.
const webhookWorkTimeout = time.Minute

// webhook is POST /v1/support/webhook: signature-checked, each event id handled once. Every
// subscription event re-reads the subscription from Stripe, so deliveries in any order end in
// Stripe's own state.
func (s *Service) webhook(w http.ResponseWriter, r *http.Request) {
	payload, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxWebhookBody))
	if err != nil {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "the request body could not be read", nil)
		return
	}
	event, err := webhook.ConstructEvent(payload, r.Header.Get("Stripe-Signature"), s.WebhookSecret)
	if err != nil {
		s.logger().Warn("support: webhook rejected", "err", err)
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "the webhook signature could not be verified", nil)
		return
	}
	work, cancel := context.WithTimeout(context.WithoutCancel(r.Context()), webhookWorkTimeout)
	defer cancel()
	if err := s.HandleEvent(work, event); err != nil {
		s.fail(w, r, "webhook", err)
		return
	}
	httpx.WriteOK(w, r, http.StatusOK, nil)
}

// HandleEvent handles one verified event once: a replayed id already processed is a no-op.
func (s *Service) HandleEvent(ctx context.Context, event stripe.Event) error {
	done, err := s.Store.SeenEvent(ctx, event.ID, string(event.Type))
	if err != nil || done {
		return err
	}
	if err := s.dispatch(ctx, event); err != nil {
		return err
	}
	return s.Store.MarkEventProcessed(ctx, event.ID)
}

// dispatch routes an event by type; any other type is acknowledged and ignored.
func (s *Service) dispatch(ctx context.Context, event stripe.Event) error {
	switch event.Type {
	case "checkout.session.completed":
		return s.onCheckoutCompleted(ctx, event.Data.Raw)
	case "customer.subscription.created", "customer.subscription.updated", "customer.subscription.deleted":
		var obj struct {
			ID string `json:"id"`
		}
		if err := json.Unmarshal(event.Data.Raw, &obj); err != nil {
			return fmt.Errorf("support: %s: %w", event.Type, err)
		}
		return s.SyncSubscription(ctx, obj.ID)
	case "invoice.paid":
		return s.onInvoicePaid(ctx, event.Data.Raw)
	case "charge.refunded":
		var obj struct {
			ID string `json:"id"`
		}
		if err := json.Unmarshal(event.Data.Raw, &obj); err != nil {
			return fmt.Errorf("support: charge.refunded: %w", err)
		}
		if s.Creators == nil || obj.ID == "" {
			return nil
		}
		return s.Creators.ChargeRefunded(ctx, obj.ID)
	}
	return nil
}

// idOf reads a Stripe reference that is an id string or an expanded object.
type idOf string

func (i *idOf) UnmarshalJSON(b []byte) error {
	var s string
	if err := json.Unmarshal(b, &s); err == nil {
		*i = idOf(s)
		return nil
	}
	var obj struct {
		ID string `json:"id"`
	}
	if err := json.Unmarshal(b, &obj); err != nil {
		return err
	}
	*i = idOf(obj.ID)
	return nil
}

// onCheckoutCompleted writes the new support from its subscription and attributes a creator code.
func (s *Service) onCheckoutCompleted(ctx context.Context, raw json.RawMessage) error {
	var sess struct {
		Mode         string            `json:"mode"`
		Subscription idOf              `json:"subscription"`
		Metadata     map[string]string `json:"metadata"`
	}
	if err := json.Unmarshal(raw, &sess); err != nil {
		return fmt.Errorf("support: checkout.session.completed: %w", err)
	}
	ref, ok := refFrom(sess.Metadata)
	if !ok || sess.Mode != "subscription" || sess.Subscription == "" {
		return nil
	}
	if err := s.SyncSubscription(ctx, string(sess.Subscription)); err != nil {
		return err
	}
	if ref.Code != "" && s.Creators != nil {
		return s.Creators.CodeRedeemed(ctx, ref.UserID, ref.Code)
	}
	return nil
}

// onInvoicePaid pays the creator's share on a support invoice and moves the period forward.
func (s *Service) onInvoicePaid(ctx context.Context, raw json.RawMessage) error {
	var inv struct {
		ID     string `json:"id"`
		Parent *struct {
			SubscriptionDetails *struct {
				Subscription idOf `json:"subscription"`
			} `json:"subscription_details"`
		} `json:"parent"`
	}
	if err := json.Unmarshal(raw, &inv); err != nil {
		return fmt.Errorf("support: invoice.paid: %w", err)
	}
	if inv.Parent == nil || inv.Parent.SubscriptionDetails == nil || inv.Parent.SubscriptionDetails.Subscription == "" {
		return nil
	}
	subID := string(inv.Parent.SubscriptionDetails.Subscription)
	if err := s.SyncSubscription(ctx, subID); err != nil {
		return err
	}
	row, ok, err := s.Store.RowBySubscription(ctx, subID)
	if err != nil || !ok || s.Creators == nil {
		return err
	}
	return s.Creators.InvoicePaid(ctx, row.UserID, inv.ID)
}

// SyncSubscription writes one subscription from Stripe's current state. A subscription that is
// not guild support is ignored; one Stripe no longer has ends its row. A second live support
// for the same account and guild (two checkouts that raced) is stopped renewing and logged
// for the owner to refund; it never counts.
func (s *Service) SyncSubscription(ctx context.Context, id string) error {
	if s.Gateway == nil || id == "" {
		return nil
	}
	row, known, err := s.Store.RowBySubscription(ctx, id)
	if err != nil {
		return err
	}
	sub, err := s.Gateway.Subscription(ctx, id)
	if errors.Is(err, ErrNoSubscription) {
		if !known {
			return nil
		}
		if err := s.Store.EndRow(ctx, row.ID); err != nil {
			return err
		}
		return s.afterEnd(ctx, row.GuildID)
	}
	if err != nil {
		return err
	}
	ref, ok := refFrom(sub.Metadata)
	if known {
		ref, ok = rowRef(row), true
	}
	if !ok {
		return nil
	}
	_, err = s.Apply(ctx, sub, ref)
	if errors.Is(err, ErrDuplicate) {
		s.logger().Error("support", "op", "duplicate", "subscription", id, "guild_id", ref.GuildID,
			"user_id", ref.UserID, "effect", "stopped renewing; refund it in Stripe")
		if !sub.CancelAtPeriodEnd && counted(sub.Status) {
			_, err := s.Gateway.CancelAtPeriodEnd(ctx, id)
			return err
		}
		return nil
	}
	return err
}

// afterEnd recomputes the guild and its roles after a row ended.
func (s *Service) afterEnd(ctx context.Context, guildID int64) error {
	if err := s.Recompute(ctx, guildID); err != nil {
		return err
	}
	s.SyncRoles(ctx, guildID)
	return nil
}

// SeenEvent records an event id and reports whether it was already processed.
func (s *Store) SeenEvent(ctx context.Context, id, typ string) (bool, error) {
	if _, err := s.Pool.Exec(ctx, `insert into support_webhook_events (id, type) values ($1, $2)
		on conflict (id) do nothing`, id, typ); err != nil {
		return false, fmt.Errorf("support: record event: %w", err)
	}
	var processed *time.Time
	if err := s.Pool.QueryRow(ctx, `select processed_at from support_webhook_events where id = $1`, id).Scan(&processed); err != nil {
		return false, fmt.Errorf("support: read event: %w", err)
	}
	return processed != nil, nil
}

// MarkEventProcessed stamps an event handled.
func (s *Store) MarkEventProcessed(ctx context.Context, id string) error {
	if _, err := s.Pool.Exec(ctx, `update support_webhook_events set processed_at = now() where id = $1`, id); err != nil {
		return fmt.Errorf("support: mark event: %w", err)
	}
	return nil
}

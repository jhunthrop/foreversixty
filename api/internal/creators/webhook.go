// api/internal/creators/webhook.go
package creators

import (
	"context"
	"io"
	"net/http"
	"time"

	"github.com/stripe/stripe-go/v82/webhook"

	"github.com/jhunthrop/foreversixty/api/internal/httpx"
)

// WebhookPath is the Stripe Connect endpoint's URL. It keeps the path the endpoint was
// registered on when billing still owned it, so the Stripe configuration needs no change.
const WebhookPath = "/v1/billing/webhook"

// maxWebhookBody bounds a Connect event's JSON: a few KB, with generous headroom.
const maxWebhookBody = 64 << 10

// webhookWorkTimeout bounds one delivery's work once it no longer follows the request.
const webhookWorkTimeout = time.Minute

// webhook is POST /v1/billing/webhook: the Connect endpoint's events, signature-checked against
// ConnectWebhookSecret. Only a connected account's account.updated does anything (the status is
// re-read from Stripe); every other verified event is acknowledged and ignored.
func (s *Service) webhook(w http.ResponseWriter, r *http.Request) {
	payload, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxWebhookBody))
	if err != nil {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "the request body could not be read", nil)
		return
	}
	event, err := webhook.ConstructEvent(payload, r.Header.Get("Stripe-Signature"), s.ConnectWebhookSecret)
	if err != nil {
		s.logger().Warn("creators: webhook rejected", "err", err)
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "the webhook signature could not be verified", nil)
		return
	}
	if event.Account != "" && event.Type == "account.updated" {
		work, cancel := context.WithTimeout(context.WithoutCancel(r.Context()), webhookWorkTimeout)
		defer cancel()
		if err := s.AccountUpdated(work, event.Account); err != nil {
			s.fail(w, r, "webhook", err)
			return
		}
	}
	httpx.WriteOK(w, r, http.StatusOK, nil)
}

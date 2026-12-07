package support

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/auth"
	"github.com/jhunthrop/foreversixty/api/internal/httpx"
)

// WebhookPath is the support endpoint's own URL (its own signing secret).
const WebhookPath = "/v1/support/webhook"

// maxBody bounds a request body.
const maxBody = 4 << 10

// writesPerHour is each write route's budget per account.
const writesPerHour = 20

// Mount registers the support routes. Off (SUPPORT_ENABLED) the caller does not mount them, so
// they answer 404.
func Mount(mux *http.ServeMux, s *Service) {
	perAccount := httpx.RateLimitByKey(writesPerHour, time.Hour, func(r *http.Request) (string, bool) {
		id := auth.ActorFrom(r.Context()).UserID
		return strconv.FormatInt(id, 10), id != 0
	})
	write := func(pattern string, h http.HandlerFunc) {
		mux.Handle(pattern, auth.RequireSession(perAccount(h).ServeHTTP))
	}
	mux.HandleFunc("GET /v1/guilds/{id}/support", s.view)
	write("POST /v1/guilds/{id}/support/checkout", s.checkout)
	write("PATCH /v1/guilds/{id}/support", s.change)
	write("DELETE /v1/guilds/{id}/support", s.cancel)
	write("PUT /v1/guilds/{id}/support/discord-role", s.discordRole)
	if s.WebhookSecret != "" {
		mux.HandleFunc("POST "+WebhookPath, s.webhook)
	}
}

func guildID(r *http.Request) (int64, bool) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	return id, err == nil && id > 0
}

func (s *Service) view(w http.ResponseWriter, r *http.Request) {
	id, ok := guildID(r)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
		return
	}
	viewer := auth.ActorFrom(r.Context()).UserID
	v, found, err := s.View(r.Context(), id, viewer)
	if err != nil {
		s.fail(w, r, "view", err)
		return
	}
	if !found {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
		return
	}
	httpx.CachePrivateNoStore(w)
	httpx.WriteOK(w, r, http.StatusOK, v)
}

func (s *Service) checkout(w http.ResponseWriter, r *http.Request) {
	id, ok := guildID(r)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
		return
	}
	var req CheckoutRequest
	if !decode(w, r, &req) {
		return
	}
	u, err := s.Checkout(r.Context(), id, auth.ActorFrom(r.Context()).UserID, req)
	if err != nil {
		s.fail(w, r, "checkout", err)
		return
	}
	httpx.WriteOK(w, r, http.StatusOK, map[string]string{"url": u})
}

// changeRequest is PATCH /v1/guilds/{id}/support's body.
type changeRequest struct {
	Boosts int `json:"boosts"`
}

func (s *Service) change(w http.ResponseWriter, r *http.Request) {
	id, ok := guildID(r)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
		return
	}
	var req changeRequest
	if !decode(w, r, &req) {
		return
	}
	if _, err := s.ChangeBoosts(r.Context(), id, auth.ActorFrom(r.Context()).UserID, req.Boosts); err != nil {
		s.fail(w, r, "change", err)
		return
	}
	s.answerView(w, r, id)
}

func (s *Service) cancel(w http.ResponseWriter, r *http.Request) {
	id, ok := guildID(r)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
		return
	}
	if _, err := s.Cancel(r.Context(), id, auth.ActorFrom(r.Context()).UserID); err != nil {
		s.fail(w, r, "cancel", err)
		return
	}
	s.answerView(w, r, id)
}

// roleRequest is PUT /v1/guilds/{id}/support/discord-role's body; "" clears the role.
type roleRequest struct {
	RoleID string `json:"role_id"`
}

func (s *Service) discordRole(w http.ResponseWriter, r *http.Request) {
	id, ok := guildID(r)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
		return
	}
	var req roleRequest
	if !decode(w, r, &req) {
		return
	}
	if err := s.SetDiscordRole(r.Context(), id, auth.ActorFrom(r.Context()).UserID, req.RoleID); err != nil {
		s.fail(w, r, "discord_role", err)
		return
	}
	httpx.WriteOK(w, r, http.StatusOK, map[string]string{"role_id": req.RoleID})
}

// answerView answers a write with the guild's support as the writer now sees it.
func (s *Service) answerView(w http.ResponseWriter, r *http.Request, guildID int64) {
	v, _, err := s.View(r.Context(), guildID, auth.ActorFrom(r.Context()).UserID)
	if err != nil {
		s.fail(w, r, "view", err)
		return
	}
	httpx.WriteOK(w, r, http.StatusOK, v)
}

// fail answers an error as what it means; anything else is a 500 with the error logged.
func (s *Service) fail(w http.ResponseWriter, r *http.Request, op string, err error) {
	var fe *FieldError
	switch {
	case errors.As(err, &fe):
		httpx.WriteError(w, r, http.StatusUnprocessableEntity, "invalid", "check the fields", fe.Fields)
	case errors.Is(err, ErrBadCode):
		httpx.WriteError(w, r, http.StatusUnprocessableEntity, "code", "that creator code is not one we know",
			map[string]string{"code": "unknown"})
	case errors.Is(err, ErrNotMember):
		httpx.WriteError(w, r, http.StatusForbidden, "not_member", "only your own character in this guild can support it", nil)
	case errors.Is(err, ErrNotOfficer):
		httpx.WriteError(w, r, http.StatusForbidden, "forbidden", "officers only", nil)
	case errors.Is(err, ErrAlreadySupporting):
		httpx.WriteError(w, r, http.StatusConflict, "already_supporting",
			"you already support this guild; change your boosts instead", nil)
	case errors.Is(err, ErrNotSupporting):
		httpx.WriteError(w, r, http.StatusNotFound, "not_supporting", "you do not support this guild", nil)
	case errors.Is(err, ErrNoGuild):
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
	case errors.Is(err, ErrStripeOff):
		httpx.WriteError(w, r, http.StatusServiceUnavailable, "stripe_off", "support is not available just now", nil)
	default:
		s.logger().Error("support", "id", httpx.RequestIDFrom(r.Context()), "op", op, "err", err)
		httpx.WriteError(w, r, http.StatusInternalServerError, "internal", "that didn't work just now", nil)
	}
}

// decode reads one JSON object and nothing else.
func decode(w http.ResponseWriter, r *http.Request, v any) bool {
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBody))
	dec.DisallowUnknownFields()
	if err := dec.Decode(v); err != nil || dec.More() {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "the request body could not be read", nil)
		return false
	}
	return true
}

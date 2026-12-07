// api/internal/guilds/application_messages_handler.go
//
// The application thread's routes: GET and POST /v1/guilds/{id}/applications/{app}/messages,
// for the applicant and the guild's verified officers only.
package guilds

import (
	"errors"
	"net/http"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/auth"
	"github.com/jhunthrop/foreversixty/api/internal/httpx"
)

const (
	// applicationMessagesPerHour is the per-IP cap on thread messages.
	applicationMessagesPerHour = 120
	applicationThreadFail      = "could not load that conversation just now"
)

// mountApplicationThreadRoutes registers the thread's routes.
func mountApplicationThreadRoutes(mux *http.ServeMux, s *Service, trustedProxyHops int) {
	limit := httpx.RateLimitPer(applicationMessagesPerHour, time.Hour, trustedProxyHops)
	mux.HandleFunc("GET /v1/guilds/{id}/applications/{app}/messages", auth.RequireSession(s.getApplicationThread))
	mux.Handle("POST /v1/guilds/{id}/applications/{app}/messages", limit(auth.RequireSession(s.postApplicationThread)))
}

// threadIDs reads {id} and {app}, writing the 404 itself when either is not an id.
func threadIDs(w http.ResponseWriter, r *http.Request) (guildID, appID int64, ok bool) {
	guildID, ok = guildIDFrom(r)
	if !ok {
		writeGuildNotFound(w, r)
		return 0, 0, false
	}
	appID, ok = applicationIDFrom(w, r)
	return guildID, appID, ok
}

// getApplicationThread is GET …/applications/{app}/messages: the thread, oldest first.
func (s *Service) getApplicationThread(w http.ResponseWriter, r *http.Request) {
	guildID, appID, ok := threadIDs(w, r)
	if !ok {
		return
	}
	uid := auth.ActorFrom(r.Context()).UserID
	t, err := s.ApplicationThread(r.Context(), guildID, appID, uid)
	if s.writeThreadError(w, r, "application_thread", err) {
		return
	}
	// Reading the thread reads it in the Messages panel too; a failed mark never fails the read.
	if err := s.markThreadRead(r.Context(), uid, appID); err != nil {
		s.logger().Warn("guilds", "op", "application_thread_read", "application_id", appID, "err", err)
	}
	httpx.CachePrivateNoStore(w)
	httpx.WriteOK(w, r, http.StatusOK, t)
}

type threadMessageInput struct {
	Body string `json:"body"`
}

// postApplicationThread is POST …/applications/{app}/messages {body}: the new message.
func (s *Service) postApplicationThread(w http.ResponseWriter, r *http.Request) {
	guildID, appID, ok := threadIDs(w, r)
	if !ok {
		return
	}
	var in threadMessageInput
	if err := decodeJSON(w, r, &in); err != nil {
		return
	}
	ctx := r.Context()
	userID := auth.ActorFrom(ctx).UserID
	a, err := s.Store.application(ctx, guildID, appID)
	if s.writeThreadError(w, r, "application_message", err) {
		return
	}
	role, err := s.threadRole(ctx, a, userID)
	if s.writeThreadError(w, r, "application_message", err) {
		return
	}
	m, err := s.PostApplicationMessage(ctx, guildID, appID, userID, role, in.Body, nil)
	if s.writeThreadError(w, r, "application_message", err) {
		return
	}
	s.logger().Info("guilds", "op", "application_message", "guild_id", guildID, "application_id", appID,
		"user_id", userID, "role", role)
	httpx.WriteOK(w, r, http.StatusCreated, m)
}

// writeThreadError writes the refusal or failure for err and reports whether it wrote one.
func (s *Service) writeThreadError(w http.ResponseWriter, r *http.Request, op string, err error) bool {
	switch {
	case err == nil:
		return false
	case errors.Is(err, ErrNotFound):
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such application", nil)
	case errors.Is(err, ErrNotInThread):
		httpx.WriteError(w, r, http.StatusForbidden, "forbidden", "only the applicant and the guild's officers can read this", nil)
	case errors.Is(err, ErrThreadClosed):
		httpx.WriteError(w, r, http.StatusConflict, "thread_closed", "this conversation is closed", nil)
	case errors.Is(err, ErrInvalidMessage):
		httpx.WriteError(w, r, http.StatusUnprocessableEntity, "invalid", "write a message of at most 1000 characters",
			map[string]string{"body": "1 to 1000 characters"})
	default:
		s.fail(w, r, op, err, applicationThreadFail)
	}
	return true
}

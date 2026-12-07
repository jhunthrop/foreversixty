package server

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/events"
	"github.com/jhunthrop/foreversixty/api/internal/push"
)

// The app notification routes ship dark: unmounted unless their handlers are wired.
func TestAppNotificationRoutesAreUnmountedByDefault(t *testing.T) {
	routes := []struct{ method, path string }{
		{http.MethodGet, "/v1/me/notifications"},
		{http.MethodPatch, "/v1/me/notifications"},
		{http.MethodPost, "/v1/me/push-tokens"},
		{http.MethodDelete, "/v1/me/push-tokens/abc"},
		{http.MethodGet, "/v1/me/activity"},
		{http.MethodPost, "/v1/me/activity/read"},
	}
	dark := NewRouter(Deps{})
	lit := NewRouter(Deps{Notifications: &events.Handler{Store: &events.Store{}, Activity: &events.Store{}}, PushTokens: &push.Handler{}})
	for _, r := range routes {
		rec := httptest.NewRecorder()
		dark.ServeHTTP(rec, httptest.NewRequest(r.method, r.path, nil))
		if rec.Code != http.StatusNotFound {
			t.Errorf("dark %s %s = %d", r.method, r.path, rec.Code)
		}
		rec = httptest.NewRecorder()
		lit.ServeHTTP(rec, httptest.NewRequest(r.method, r.path, nil))
		if rec.Code != http.StatusUnauthorized {
			t.Errorf("lit anonymous %s %s = %d", r.method, r.path, rec.Code)
		}
	}
}

// The web's bell reads the Activity inbox before app push: with the notification choices
// unwired (APP_NOTIFICATIONS_ENABLED off) the Activity routes still answer a signed-out caller
// 401 and the choices 404.
func TestActivityRoutesMountWithoutTheNotificationChoices(t *testing.T) {
	web := NewRouter(Deps{Notifications: &events.Handler{Activity: &events.Store{}}})
	for _, r := range []struct {
		method, path string
		want         int
	}{
		{http.MethodGet, "/v1/me/activity", http.StatusUnauthorized},
		{http.MethodPost, "/v1/me/activity/read", http.StatusUnauthorized},
		{http.MethodGet, "/v1/me/notifications", http.StatusNotFound},
		{http.MethodPost, "/v1/me/push-tokens", http.StatusNotFound},
	} {
		rec := httptest.NewRecorder()
		web.ServeHTTP(rec, httptest.NewRequest(r.method, r.path, nil))
		if rec.Code != r.want {
			t.Errorf("%s %s = %d, want %d", r.method, r.path, rec.Code, r.want)
		}
	}
}

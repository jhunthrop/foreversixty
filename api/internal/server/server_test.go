package server

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"reflect"
	"strings"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/account"
	"github.com/jhunthrop/foreversixty/api/internal/httpx"
	"github.com/jhunthrop/foreversixty/api/internal/phase"
)

func TestHealthAndVersion(t *testing.T) {
	h := NewRouter(Deps{Version: "test-1"})
	for _, tc := range []struct{ path, want string }{
		{"/health", `"status":"ok"`},
		{"/version", `"version":"test-1"`},
	} {
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, tc.path, nil))
		if rec.Code != 200 || !strings.Contains(rec.Body.String(), tc.want) {
			t.Fatalf("%s: code=%d body=%s", tc.path, rec.Code, rec.Body.String())
		}
	}
}

func TestThePhasesRouteServesTheBoundaries(t *testing.T) {
	h := NewRouter(Deps{Version: "test"})
	w := httptest.NewRecorder()
	h.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/v1/phases", nil))
	if w.Code != http.StatusOK {
		t.Fatalf("status %d, want 200", w.Code)
	}
	var env struct {
		OK   bool `json:"ok"`
		Data struct {
			Phases []struct {
				Name  string    `json:"name"`
				Start time.Time `json:"start"`
			} `json:"phases"`
		} `json:"data"`
	}
	if err := json.NewDecoder(w.Body).Decode(&env); err != nil {
		t.Fatal(err)
	}
	if !env.OK || len(env.Data.Phases) != len(phase.Boundaries) {
		t.Fatalf("envelope: %+v", env)
	}
	if env.Data.Phases[0].Name != phase.Boundaries[0].Name {
		t.Errorf("first phase %q, want %q", env.Data.Phases[0].Name, phase.Boundaries[0].Name)
	}
	want := "public, max-age=3600"
	if cc := w.Header().Get("Cache-Control"); cc != want {
		t.Errorf("Cache-Control = %q, want %q", cc, want)
	}
}

func TestUnknownRouteReturnsEnvelope(t *testing.T) {
	h := NewRouter(Deps{Version: "test-1"})
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/nope", nil))
	if rec.Code != http.StatusNotFound {
		t.Fatalf("code = %d", rec.Code)
	}
	if ct := rec.Header().Get("Content-Type"); !strings.HasPrefix(ct, "application/json") {
		t.Fatalf("content-type = %q", ct)
	}
	body := rec.Body.String()
	if !strings.Contains(body, `"ok":false`) || !strings.Contains(body, `"code":"not_found"`) {
		t.Fatalf("unexpected body: %s", body)
	}
}

// The raid-first cut removed saved and shared builds: none of their routes is registered.
func TestRemovedRoutesAreNotRegistered(t *testing.T) {
	h := NewRouter(Deps{Version: "test-1"})
	for _, tc := range []struct{ method, path string }{
		{http.MethodPost, "/v1/builds"},
		{http.MethodGet, "/v1/builds"},
		{http.MethodGet, "/b/x"},
		{http.MethodGet, "/b/x/card.png"},
	} {
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, httptest.NewRequest(tc.method, tc.path, strings.NewReader("{}")))
		if rec.Code != http.StatusNotFound || !strings.Contains(rec.Body.String(), `"not_found"`) {
			t.Errorf("%s %s: code = %d body = %s, want the catch-all 404", tc.method, tc.path, rec.Code, rec.Body.String())
		}
	}
	deps := reflect.TypeOf(Deps{})
	for _, field := range []string{"Builds", "Site"} {
		if _, ok := deps.FieldByName(field); ok {
			t.Errorf("Deps still has a %s field", field)
		}
	}
}

func TestDeviceTrafficIsBudgetedPerDeviceNotAgainstTheBrowserOnTheSameIP(t *testing.T) {
	h := NewRouter(Deps{Version: "test-1", TrustedProxyHops: 1})
	frozen := time.Date(2026, time.October, 19, 0, 0, 0, 0, time.UTC)
	httpx.Now = func() time.Time { return frozen }
	t.Cleanup(func() { httpx.Now = time.Now })

	get := func(token string) int {
		rec := httptest.NewRecorder()
		req := httptest.NewRequest(http.MethodGet, "/version", nil)
		req.RemoteAddr = "198.51.100.8:4321"
		if token != "" {
			req.Header.Set("Authorization", "Bearer "+token)
		}
		h.ServeHTTP(rec, req)
		return rec.Code
	}

	for i := 0; i < deviceRequestsPerMinute; i++ {
		if code := get("fsd_serverdevice1"); code != http.StatusOK {
			t.Fatalf("device request %d code = %d, want 200", i+1, code)
		}
	}
	if code := get("fsd_serverdevice1"); code != http.StatusTooManyRequests {
		t.Fatalf("device past its budget code = %d, want 429", code)
	}
	if code := get(""); code != http.StatusOK {
		t.Fatalf("browser from the same IP code = %d, want 200", code)
	}
	if code := get("fsd_serverdevice2"); code != http.StatusOK {
		t.Fatalf("second device code = %d, want 200", code)
	}
}

func TestAccountDeletionIsMountedAndRefusesASignedOutCaller(t *testing.T) {
	h := NewRouter(Deps{Version: "test-1", Account: &account.Handler{Service: &account.Service{}}})
	req := httptest.NewRequest(http.MethodDelete, "/v1/me", strings.NewReader(`{"confirm":"delete"}`))
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	if rec.Code != http.StatusUnauthorized || !strings.Contains(rec.Body.String(), `"unauthorized"`) {
		t.Fatalf("status = %d, body = %s; want 401 unauthorized", rec.Code, rec.Body.String())
	}
}

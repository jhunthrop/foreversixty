package sims

import (
	"bytes"
	"encoding/json"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/httpx"
)

func crashMux(t *testing.T) (*http.ServeMux, *bytes.Buffer) {
	t.Helper()
	logged := &bytes.Buffer{}
	mux := http.NewServeMux()
	Mount(mux, &Service{Log: slog.New(slog.NewJSONHandler(logged, nil))}, 0)
	return mux, logged
}

func postCrash(mux *http.ServeMux, body string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(http.MethodPost, CrashPath, strings.NewReader(body))
	req.RemoteAddr = "203.0.113.9:4000"
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	return rec
}

func crashBody(edit func(map[string]any)) string {
	body := map[string]any{
		"spec":           "hunter-beast-mastery",
		"preset":         "bare",
		"build":          "1.60.1.71037",
		"engine_version": "f9385b498",
		"stack": []string{
			"runtime error: invalid memory address or nil pointer dereference",
			"Stack Trace:",
			"github.com/wowsims/classic/sim/hunter.init.1.func7.1(...)",
		},
	}
	if edit != nil {
		edit(body)
	}
	b, _ := json.Marshal(body)
	return string(b)
}

// A browser sim that panicked names itself: spec, preset, build, engine and the
// stack, as one structured log line the owner can search for.
func TestACrashReportIsLoggedAsOneStructuredLine(t *testing.T) {
	mux, logged := crashMux(t)
	rec := postCrash(mux, crashBody(nil))
	if rec.Code != http.StatusAccepted {
		t.Fatalf("status %d, want 202: %s", rec.Code, rec.Body)
	}
	var line map[string]any
	if err := json.Unmarshal(logged.Bytes(), &line); err != nil {
		t.Fatalf("not one JSON log line: %v\n%s", err, logged)
	}
	want := map[string]any{
		"msg": "sims", "op": "browser_crash", "spec": "hunter-beast-mastery", "preset": "bare",
		"build": "1.60.1.71037", "engine": "f9385b498", "level": "WARN",
	}
	for key, value := range want {
		if line[key] != value {
			t.Errorf("%s = %v, want %v", key, line[key], value)
		}
	}
	if stack, _ := line["stack"].(string); !strings.Contains(stack, "hunter.init.1.func7.1") {
		t.Errorf("stack = %q, want the frames", stack)
	}
}

func TestACrashReportIsValidatedAtTheBoundary(t *testing.T) {
	long := strings.Repeat("x", maxCrashLineBytes+1)
	lines := make([]string, maxCrashLines+1)
	for i := range lines {
		lines[i] = "frame"
	}
	cases := []struct {
		name  string
		edit  func(map[string]any)
		field string
	}{
		{"an unknown spec", func(b map[string]any) { b["spec"] = "warrior-gladiator" }, "spec"},
		{"an unknown preset", func(b map[string]any) { b["preset"] = "everything" }, "preset"},
		{"a build that is not a client build", func(b map[string]any) { b["build"] = "latest" }, "build"},
		{"an engine that is not a sha", func(b map[string]any) { b["engine_version"] = "dev build" }, "engine_version"},
		{"no stack", func(b map[string]any) { b["stack"] = []string{} }, "stack"},
		{"too many lines", func(b map[string]any) { b["stack"] = lines }, "stack"},
		{"a line too long", func(b map[string]any) { b["stack"] = []string{long} }, "stack"},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			mux, logged := crashMux(t)
			rec := postCrash(mux, crashBody(c.edit))
			if rec.Code != http.StatusBadRequest {
				t.Fatalf("status %d, want 400", rec.Code)
			}
			var env httpx.Envelope
			if err := json.Unmarshal(rec.Body.Bytes(), &env); err != nil || env.Error == nil {
				t.Fatalf("not an error envelope: %s", rec.Body)
			}
			if _, ok := env.Error.Fields[c.field]; !ok {
				t.Errorf("fields = %v, want %q named", env.Error.Fields, c.field)
			}
			if logged.Len() != 0 {
				t.Errorf("a refused report was logged: %s", logged)
			}
		})
	}
}

// Custom names no preset, so the report carries none.
func TestACrashReportMayNameNoPreset(t *testing.T) {
	mux, _ := crashMux(t)
	if rec := postCrash(mux, crashBody(func(b map[string]any) { delete(b, "preset") })); rec.Code != http.StatusAccepted {
		t.Fatalf("status %d, want 202: %s", rec.Code, rec.Body)
	}
}

func TestACrashReportBodyIsSizeCapped(t *testing.T) {
	mux, _ := crashMux(t)
	huge := crashBody(func(b map[string]any) { b["padding"] = strings.Repeat("x", maxCrashBodyBytes) })
	if rec := postCrash(mux, huge); rec.Code != http.StatusBadRequest {
		t.Fatalf("status %d, want 400", rec.Code)
	}
}

func TestCrashReportsAreRateLimitedPerAddress(t *testing.T) {
	frozen := time.Date(2026, 12, 7, 12, 0, 0, 0, time.UTC)
	was := httpx.Now
	httpx.Now = func() time.Time { return frozen }
	t.Cleanup(func() { httpx.Now = was })

	mux, _ := crashMux(t)
	for i := range crashReportsPerHour {
		if rec := postCrash(mux, crashBody(nil)); rec.Code != http.StatusAccepted {
			t.Fatalf("report %d: status %d, want 202", i+1, rec.Code)
		}
	}
	if rec := postCrash(mux, crashBody(nil)); rec.Code != http.StatusTooManyRequests {
		t.Fatalf("status %d, want 429 past %d an hour", rec.Code, crashReportsPerHour)
	}
}

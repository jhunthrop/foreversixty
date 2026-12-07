package lfg

import (
	"bytes"
	"context"
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"os"
	"sync"
	"testing"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/jhunthrop/foreversixty/api/internal/auth"
	"github.com/jhunthrop/foreversixty/api/internal/db"
	"github.com/jhunthrop/foreversixty/api/internal/events"
)

type fakeEvents struct {
	mu   sync.Mutex
	sent []events.Event
}

func (f *fakeEvents) Publish(_ context.Context, e events.Event) error {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.sent = append(f.sent, e)
	return nil
}

type harness struct {
	t      *testing.T
	pool   *pgxpool.Pool
	svc    *Service
	events *fakeEvents
	mux    *http.ServeMux
	now    time.Time
}

func testPool(t *testing.T) *pgxpool.Pool {
	t.Helper()
	url := os.Getenv("TEST_DATABASE_URL")
	if url == "" {
		t.Skip("TEST_DATABASE_URL not set; start docker-compose.test.yml")
	}
	if err := db.Migrate(url); err != nil {
		t.Fatal(err)
	}
	pool, err := db.Connect(context.Background(), url)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	if _, err := pool.Exec(context.Background(), `truncate users, guilds, characters cascade`); err != nil {
		t.Fatal(err)
	}
	return pool
}

func newHarness(t *testing.T) *harness {
	t.Helper()
	h := &harness{t: t, pool: testPool(t), events: &fakeEvents{}, now: time.Date(2026, 12, 9, 12, 0, 0, 0, time.UTC)}
	h.svc = &Service{Store: &Store{Pool: h.pool}, Events: h.events, PublicBaseURL: "https://foreversixty.gg",
		Log: slog.New(slog.NewTextHandler(io.Discard, nil)), Now: func() time.Time { return h.now }}
	h.mux = http.NewServeMux()
	Mount(h.mux, h.svc)
	return h
}

func (h *harness) exec(sql string, args ...any) {
	h.t.Helper()
	if _, err := h.pool.Exec(context.Background(), sql, args...); err != nil {
		h.t.Fatalf("%s: %v", sql, err)
	}
}

func (h *harness) user(email string) int64 {
	h.t.Helper()
	var id int64
	var addr any
	if email != "" {
		addr = email
	}
	if err := h.pool.QueryRow(context.Background(), `insert into users (bnet_sub, battletag, email)
		values (gen_random_uuid()::text, 'player#1', $1) returning id`, addr).Scan(&id); err != nil {
		h.t.Fatal(err)
	}
	return id
}

// character gives the account a character: key us/normal/<slug>.
func (h *harness) character(userID int64, slug, class string) string {
	key := "us/normal/" + slug
	h.exec(`insert into characters (key, region, ruleset, name, class, user_id, level, faction)
		values ($1, 'us', 'normal', $2, $3, $4, 60, 'horde')`, key, slug, class, userID)
	return key
}

// guild makes a guild with recruiting open at the support level, and the account its officer.
func (h *harness) guild(name string, level int, officer int64) int64 {
	h.t.Helper()
	var id int64
	if err := h.pool.QueryRow(context.Background(), `insert into guilds (region, ruleset, name, recruit_open, support_level, faction)
		values ('us', 'normal', $1, true, $2, 'horde') returning id`, name, level).Scan(&id); err != nil {
		h.t.Fatal(err)
	}
	if officer != 0 {
		h.exec(`insert into guild_members (guild_id, user_id, rank, verified_at) values ($1, $2, 'officer', now())`, id, officer)
	}
	return id
}

func (h *harness) call(method, path string, userID int64, body any) *httptest.ResponseRecorder {
	h.t.Helper()
	var buf bytes.Buffer
	if body != nil {
		if err := json.NewEncoder(&buf).Encode(body); err != nil {
			h.t.Fatal(err)
		}
	}
	r := httptest.NewRequest(method, path, &buf)
	if userID != 0 {
		r = r.WithContext(auth.WithActor(r.Context(), auth.Actor{UserID: userID, Method: "session"}))
	}
	w := httptest.NewRecorder()
	h.mux.ServeHTTP(w, r)
	return w
}

// list puts a listing on as the owner, failing the test unless it lands.
func (h *harness) list(userID int64, key string, in Input) {
	h.t.Helper()
	if _, err := h.svc.Put(context.Background(), userID, key, in); err != nil {
		h.t.Fatalf("list %s: %v", key, err)
	}
}

// directoryPage reads GET /v1/lfg?query.
func (h *harness) directoryPage(query string, viewer int64) Page {
	h.t.Helper()
	w := h.call("GET", "/v1/lfg?"+query, viewer, nil)
	if w.Code != http.StatusOK {
		h.t.Fatalf("GET /v1/lfg: %d %s", w.Code, w.Body)
	}
	var env struct{ Data Page }
	if err := json.Unmarshal(w.Body.Bytes(), &env); err != nil {
		h.t.Fatal(err)
	}
	return env.Data
}

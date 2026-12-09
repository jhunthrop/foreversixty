package support

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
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
	"github.com/jhunthrop/foreversixty/api/internal/notify"
)

// fakeGateway is Stripe in memory: customers, checkout sessions and subscriptions.
type fakeGateway struct {
	mu        sync.Mutex
	customers int
	sessions  []CheckoutParams
	subs      map[string]Subscription
	cancels   int
}

func newFakeGateway() *fakeGateway { return &fakeGateway{subs: map[string]Subscription{}} }

func (g *fakeGateway) CreateCustomer(_ context.Context, userID int64) (string, error) {
	g.mu.Lock()
	defer g.mu.Unlock()
	g.customers++
	return fmt.Sprintf("cus_%d", userID), nil
}

func (g *fakeGateway) CreateCheckout(_ context.Context, p CheckoutParams) (string, error) {
	g.mu.Lock()
	defer g.mu.Unlock()
	g.sessions = append(g.sessions, p)
	return fmt.Sprintf("https://checkout.stripe.test/%d", len(g.sessions)), nil
}

// complete makes the subscription the last session would have made, as Stripe does on payment.
func (g *fakeGateway) complete(id string, periodEnd time.Time) Subscription {
	g.mu.Lock()
	defer g.mu.Unlock()
	p := g.sessions[len(g.sessions)-1]
	sub := Subscription{ID: id, CustomerID: p.CustomerID, Status: StatusActive, Quantity: p.Boosts,
		CurrentPeriodEnd: periodEnd, Metadata: p.Metadata}
	g.subs[id] = sub
	return sub
}

func (g *fakeGateway) set(sub Subscription) {
	g.mu.Lock()
	defer g.mu.Unlock()
	g.subs[sub.ID] = sub
}

func (g *fakeGateway) Subscription(_ context.Context, id string) (Subscription, error) {
	g.mu.Lock()
	defer g.mu.Unlock()
	sub, ok := g.subs[id]
	if !ok {
		return Subscription{}, ErrNoSubscription
	}
	return sub, nil
}

func (g *fakeGateway) SetQuantity(_ context.Context, id string, q int) (Subscription, error) {
	g.mu.Lock()
	defer g.mu.Unlock()
	sub := g.subs[id]
	sub.Quantity, sub.CancelAtPeriodEnd = q, false
	g.subs[id] = sub
	return sub, nil
}

func (g *fakeGateway) CancelAtPeriodEnd(_ context.Context, id string) (Subscription, error) {
	g.mu.Lock()
	defer g.mu.Unlock()
	sub := g.subs[id]
	sub.CancelAtPeriodEnd = true
	g.subs[id] = sub
	g.cancels++
	return sub, nil
}

// fakeCreators records the creator hooks.
type fakeCreators struct {
	mu       sync.Mutex
	live     map[string]bool
	redeemed []string
	invoices []string
	refunds  []string
}

func (c *fakeCreators) CodeIsLive(_ context.Context, code string) (bool, error) {
	return c.live[code], nil
}

func (c *fakeCreators) CodeRedeemed(_ context.Context, userID int64, code string) error {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.redeemed = append(c.redeemed, fmt.Sprintf("%d:%s", userID, code))
	return nil
}

func (c *fakeCreators) InvoicePaid(_ context.Context, userID int64, invoiceID string) error {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.invoices = append(c.invoices, fmt.Sprintf("%d:%s", userID, invoiceID))
	return nil
}

func (c *fakeCreators) ChargeRefunded(_ context.Context, chargeID string) error {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.refunds = append(c.refunds, chargeID)
	return nil
}

// fakeStanding makes officers of the listed accounts.
type fakeStanding struct{ officers map[int64]bool }

func (f fakeStanding) GuildStanding(_ context.Context, _, userID int64) (notify.GuildStanding, bool, error) {
	return notify.GuildStanding{Officer: f.officers[userID]}, true, nil
}

// fakeRoles records role grants and removals.
type fakeRoles struct {
	mu    sync.Mutex
	calls []string
}

func (f *fakeRoles) GrantGuildRole(_ context.Context, guildID, userID int64, roleID string) (string, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.calls = append(f.calls, fmt.Sprintf("grant %d %d %s", guildID, userID, roleID))
	return "granted", nil
}

func (f *fakeRoles) SetGuildRoleIcon(_ context.Context, guildID int64, roleID string) (string, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.calls = append(f.calls, fmt.Sprintf("icon %d %s", guildID, roleID))
	return "granted", nil
}

func (f *fakeRoles) RemoveGuildRole(_ context.Context, guildID, userID int64, roleID string) (string, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.calls = append(f.calls, fmt.Sprintf("remove %d %d %s", guildID, userID, roleID))
	return "removed", nil
}

type harness struct {
	t        *testing.T
	pool     *pgxpool.Pool
	gw       *fakeGateway
	creators *fakeCreators
	roles    *fakeRoles
	svc      *Service
	mux      *http.ServeMux
	now      time.Time
}

const testSecret = "whsec_test_support"

func newHarness(t *testing.T) *harness {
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
	if _, err := pool.Exec(context.Background(),
		`truncate users, guilds, characters, guild_supports, support_webhook_events, stripe_customers cascade`); err != nil {
		t.Fatal(err)
	}
	h := &harness{t: t, pool: pool, gw: newFakeGateway(), creators: &fakeCreators{live: map[string]bool{"BOW1": true}},
		roles: &fakeRoles{}, now: time.Date(2026, 12, 9, 12, 0, 0, 0, time.UTC)}
	h.svc = &Service{Store: &Store{Pool: pool}, Gateway: h.gw, PriceID: "price_boost", WebhookSecret: testSecret,
		PublicBaseURL: "https://foreversixty.gg", Creators: h.creators, Roles: h.roles,
		Log: slog.New(slog.NewTextHandler(&bytes.Buffer{}, nil)), Now: func() time.Time { return h.now }}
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

func (h *harness) user() int64 {
	h.t.Helper()
	var id int64
	if err := h.pool.QueryRow(context.Background(), `insert into users (bnet_sub, battletag)
		values (gen_random_uuid()::text, 'player#' || floor(random()*100000)::text) returning id`).Scan(&id); err != nil {
		h.t.Fatal(err)
	}
	return id
}

func (h *harness) guild(name string) int64 {
	h.t.Helper()
	var id int64
	if err := h.pool.QueryRow(context.Background(), `insert into guilds (region, ruleset, name) values ('us', 'normal', $1)
		returning id`, name).Scan(&id); err != nil {
		h.t.Fatal(err)
	}
	return id
}

// member gives the account a character on the guild's roster.
func (h *harness) member(guildID, userID int64, key string) {
	h.exec(`insert into characters (key, region, ruleset, name, class, user_id) values ($1, 'us', 'normal', $1, 'warrior', $2)
		on conflict (key) do nothing`, key, userID)
	h.exec(`insert into guild_characters (guild_id, character_key, user_id) values ($1, $2, $3)`, guildID, key, userID)
}

// call makes a request as userID (0: signed out) and answers the recorder.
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

// level reads the guild's cached boosts and level.
func (h *harness) level(guildID int64) (boosts, level int) {
	h.t.Helper()
	if err := h.pool.QueryRow(context.Background(), `select support_boosts, support_level from guilds where id = $1`,
		guildID).Scan(&boosts, &level); err != nil {
		h.t.Fatal(err)
	}
	return boosts, level
}

// support checks out and completes a support for the member, as Stripe and the webhook would.
func (h *harness) support(guildID, userID int64, key string, boosts int, subID string) {
	h.t.Helper()
	w := h.call("POST", fmt.Sprintf("/v1/guilds/%d/support/checkout", guildID), userID,
		map[string]any{"character_key": key, "boosts": boosts})
	if w.Code != http.StatusOK {
		h.t.Fatalf("checkout = %d %s", w.Code, w.Body)
	}
	h.gw.complete(subID, h.now.Add(30*24*time.Hour))
	if err := h.svc.SyncSubscription(context.Background(), subID); err != nil {
		h.t.Fatal(err)
	}
}

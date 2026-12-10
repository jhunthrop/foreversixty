package addon

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/auth"
	"github.com/jhunthrop/foreversixty/api/internal/guilds"
	"github.com/jhunthrop/foreversixty/api/internal/sims"
	simapi "github.com/jhunthrop/foreversixty/sim/api"
)

// The raid-first cut took the builds half out of the inbox: the body has no builds key, and
// the messages still come from their own sources (a raid roster, a finished in-game sim and
// the ack of the newest export).
func TestInboxHasNoBuildsKey(t *testing.T) {
	h := newOutboxHarness(t, true)
	cleanL63(t, h.harness)
	h.pairDevice("l63-dev", false)
	h.post(withOutbox(string(contractFixture(t, "outbox-v1.json"))))
	reqs := h.simRequests()
	if len(reqs) != 1 {
		t.Fatalf("sim requests = %+v", reqs)
	}
	simStore := &sims.Store{Pool: h.pool}
	res, _, err := simStore.Get(context.Background(), reqs[0].simID)
	if err != nil {
		t.Fatal(err)
	}
	res.DPS = simapi.Estimate{Mean: 412.6, Error: 1}
	if err := simStore.Finish(context.Background(), reqs[0].simID, res); err != nil {
		t.Fatal(err)
	}
	mux := http.NewServeMux()
	Mount(mux, &Service{Store: h.store, Log: quietLog(),
		RaidRosters: &fakeRaidRosters{rows: []guilds.AddonRaidRoster{fixtureRoster(true)}}}, 0)
	h.server.Close()
	h.server = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		mux.ServeHTTP(w, r.WithContext(auth.WithActor(r.Context(), h.actor)))
	}))
	t.Cleanup(h.server.Close)

	var body map[string]json.RawMessage
	h.data(h.do(http.MethodGet, "/v1/addon/inbox", ""), &body)
	if _, ok := body["builds"]; ok {
		t.Fatalf("the inbox still carries a builds key: %s", body["builds"])
	}
	var messages []MessageEntry
	if err := json.Unmarshal(body["messages"], &messages); err != nil {
		t.Fatal(err)
	}
	for _, typ := range []string{messageRaidRoster, messageSimResult, messageAck} {
		if got := messagesOf(messages, typ); len(got) == 0 {
			t.Errorf("no %s message in %+v", typ, messages)
		}
	}
	for _, m := range messages {
		if m.Type == "build" {
			t.Errorf("a build message is still sent: %+v", m)
		}
	}
}

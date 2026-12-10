package auth

import (
	"encoding/json"
	"net/http"
	"strings"
	"testing"
)

// assertNoRealm fails when a payload names a realm: a Forever character is its name and ruleset,
// never its realm (owner rule, 2026-12-09), and Blizzard's realm names are internal
// ("CAMWOW US1 Realm 2 PvP", api/internal/bnetapi/forever_realms.go).
func assertNoRealm(t *testing.T, payload any, realms ...string) {
	t.Helper()
	raw, ok := payload.([]byte)
	if !ok {
		var err error
		if raw, err = json.Marshal(payload); err != nil {
			t.Fatal(err)
		}
	}
	if strings.Contains(string(raw), `"realm"`) {
		t.Errorf("payload carries a realm field: %s", raw)
	}
	for _, realm := range realms {
		if strings.Contains(string(raw), realm) {
			t.Errorf("payload names the realm %q: %s", realm, raw)
		}
	}
}

func TestMeNeverNamesACharactersRealm(t *testing.T) {
	h := newHarness(t)
	uid := h.seedUser(t, "realm-guard@example.com")
	if _, err := h.svc.Store.Pool.Exec(t.Context(),
		`insert into characters (key, region, ruleset, name, class, user_id, realm_name, source, imported_at, refreshed_at)
		 values ('us/pvp/go-hogs', 'us', 'pvp', 'Go Hogs', 'warrior', $1, 'CAMWOW US1 Realm 2 PvP', 'bnet', now(), now())`,
		uid); err != nil {
		t.Fatal(err)
	}
	if _, err := h.svc.Store.Pool.Exec(t.Context(),
		`insert into addon_exports (character_key, user_id, region, ruleset, name, export, source, captured_at, updated_at)
		 values ('us/pvp/go-hogs', $1, 'us', 'pvp', 'Go Hogs',
		         'FS1:1.60.1.71309:warrior:dwarf:0/0/0:|level=60|who=Go%20Hogs:CAMWOW%20US2%20Realm%204%20PvP',
		         'addon', now(), now())`, uid); err != nil {
		t.Fatal(err)
	}
	res := h.sessionRequest(t, http.MethodGet, "/v1/me", uid)
	if res.StatusCode != http.StatusOK {
		res.Body.Close()
		t.Fatalf("status = %d", res.StatusCode)
	}
	var body map[string]json.RawMessage
	h.decode(t, res, &body)
	assertNoRealm(t, []byte(body["characters"]), "CAMWOW")
}

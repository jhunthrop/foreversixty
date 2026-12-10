package reports

import (
	"net/http"
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/auth"
	"github.com/jhunthrop/foreversixty/api/internal/character"
)

// fixtureRealm is the realm every fixture unit is logged on ("Baelgrim-Nightslayer").
const fixtureRealm = "Nightslayer"

// linkOwned links a character to userID, on the fixture's realm, the way a Battle.net import
// leaves it: a characters row with the user, the ruleset and the realm name.
func linkOwned(t *testing.T, h *harness, userID int64, region, ruleset, name string) string {
	t.Helper()
	accounts := &auth.Store{Pool: h.store.Pool}
	key := character.Key(region, ruleset, name)
	if err := accounts.LinkCharacter(t.Context(), userID, auth.Character{
		Key: key, Region: region, Ruleset: ruleset, Name: name,
	}); err != nil {
		t.Fatal(err)
	}
	if _, err := h.store.Pool.Exec(t.Context(),
		`update characters set realm_name = $2 where key = $1`, key, fixtureRealm); err != nil {
		t.Fatal(err)
	}
	return key
}

// uncreditedReport makes a public report that names no logging character, as a companion
// does when the addon has never saved the character it is logging.
func uncreditedReport(t *testing.T, h *harness) string {
	t.Helper()
	res := h.json(http.MethodPost, "/v1/reports",
		`{"title":"Tuesday","visibility":"public","zone":"Blackrock Spire"}`)
	var out struct {
		ID string `json:"id"`
	}
	h.data(res, &out)
	return out.ID
}

// putFixtureFight stores fight 1 of the fixture on report id and requires it verified.
func putFixtureFight(t *testing.T, h *harness, id string) {
	t.Helper()
	b := makeBundle(t, 1, nil)
	res := h.do(http.MethodPut, "/v1/reports/"+id+"/fights/1", b.contentType, b.body)
	defer res.Body.Close()
	if res.StatusCode != http.StatusCreated {
		t.Fatalf("status = %d, want 201", res.StatusCode)
	}
}

func loggerOf(t *testing.T, h *harness, id string) *string {
	t.Helper()
	rep, err := h.store.Get(t.Context(), id)
	if err != nil {
		t.Fatal(err)
	}
	return rep.LoggingCharacter
}

func TestOneOwnedCharacterInTheRosterCreditsTheReport(t *testing.T) {
	h := newHarness(t)
	want := linkOwned(t, h, h.owner, "us", character.RulesetPvP, "Baelgrim")
	id := uncreditedReport(t, h)

	putFixtureFight(t, h, id)

	got := loggerOf(t, h, id)
	if got == nil || *got != want {
		t.Fatalf("logging character = %v, want %s", got, want)
	}
	ranked := h.ranker.fights()
	if len(ranked) != 1 || ranked[0].Region != "us" || ranked[0].Ruleset != character.RulesetPvP {
		t.Fatalf("ranked = %+v, want the fight ranked under the credited character's realm", ranked)
	}
}

func TestNoOwnedCharacterInTheRosterLeavesTheReportUncredited(t *testing.T) {
	h := newHarness(t)
	linkOwned(t, h, h.owner, "us", character.RulesetPvP, "Somebodyelse")
	id := uncreditedReport(t, h)

	putFixtureFight(t, h, id)

	if got := loggerOf(t, h, id); got != nil {
		t.Fatalf("logging character = %s, want none", *got)
	}
}

func TestTwoOwnedCharactersInTheRosterLeaveTheReportUncredited(t *testing.T) {
	h := newHarness(t)
	linkOwned(t, h, h.owner, "us", character.RulesetPvP, "Baelgrim")
	linkOwned(t, h, h.owner, "us", character.RulesetPvP, "Sunwick")
	id := uncreditedReport(t, h)

	putFixtureFight(t, h, id)

	if got := loggerOf(t, h, id); got != nil {
		t.Fatalf("logging character = %s, want none", *got)
	}
}

func TestARosterMatchNeverReplacesALoggingCharacter(t *testing.T) {
	h := newHarness(t)
	linkOwned(t, h, h.owner, "us", character.RulesetPvP, "Sunwick")
	id := h.createReport(Public) // names us/hardcore/baelgrim

	putFixtureFight(t, h, id)

	got := loggerOf(t, h, id)
	if want := character.Key("us", character.RulesetHardcore, "Baelgrim"); got == nil || *got != want {
		t.Fatalf("logging character = %v, want %s kept", got, want)
	}
}

func TestAnotherAccountsCharacterNeverCreditsTheReport(t *testing.T) {
	h := newHarness(t)
	other, err := (&auth.Store{Pool: h.store.Pool}).UpsertEmailUser(t.Context(), "stranger@example.com")
	if err != nil {
		t.Fatal(err)
	}
	linkOwned(t, h, other.ID, "us", character.RulesetPvP, "Baelgrim")
	id := uncreditedReport(t, h)

	putFixtureFight(t, h, id)

	if got := loggerOf(t, h, id); got != nil {
		t.Fatalf("logging character = %s, want none: the character is another account's", *got)
	}
}

func TestRosterMatchReadsTheUnitsOwnRulesetRegionOrRealm(t *testing.T) {
	pvpUS := OwnedCharacter{Key: "us/pvp/bow-jackzon", Region: "us", Ruleset: "pvp", Name: "Bow Jackzon"}
	onRealm := OwnedCharacter{Key: "us/normal/baelgrim", Region: "us", Ruleset: "normal",
		Name: "Baelgrim", RealmName: "Night Slayer"}
	cases := []struct {
		name    string
		players []string
		owned   []OwnedCharacter
		want    string
	}{
		{"launch unit names ruleset and region", []string{"Bow-Jackzon-PvP-US", "Other-PvP-US"},
			[]OwnedCharacter{pvpUS}, pvpUS.Key},
		{"another ruleset is another character", []string{"Bow-Jackzon-Normal-US"},
			[]OwnedCharacter{pvpUS}, ""},
		{"another region is another character", []string{"Bow-Jackzon-PvP-EU"},
			[]OwnedCharacter{pvpUS}, ""},
		{"a realm with no ruleset word matches the imported realm", []string{"Baelgrim-NightSlayer"},
			[]OwnedCharacter{onRealm}, onRealm.Key},
		{"a different realm does not match", []string{"Baelgrim-Stormrage"},
			[]OwnedCharacter{onRealm}, ""},
		{"a unit with no realm is never guessed", []string{"Baelgrim"},
			[]OwnedCharacter{onRealm}, ""},
		{"one player matching two characters is ambiguous", []string{"Bow-Jackzon-PvP"},
			[]OwnedCharacter{pvpUS, {Key: "eu/pvp/bow-jackzon", Region: "eu", Ruleset: "pvp", Name: "Bow Jackzon"}}, ""},
		{"the same player listed twice is still one", []string{"Bow-Jackzon-PvP-US", "Bow-Jackzon-PvP-US"},
			[]OwnedCharacter{pvpUS}, pvpUS.Key},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			got, ok := rosterMatch(c.players, c.owned)
			if c.want == "" {
				if ok {
					t.Fatalf("matched %s, want no match", got)
				}
				return
			}
			if !ok || got != c.want {
				t.Fatalf("got %q, %v; want %s", got, ok, c.want)
			}
		})
	}
}

package auth

import (
	"context"
	"encoding/json"
	"io"
	"maps"
	"net/http"
	"testing"

	"github.com/jhunthrop/foreversixty/sim/specs"
)

// The talent strings sum their digits per tree: 0/20/31 is the weave build's split, 0/5/46 a
// melee Survival hunter's.
const (
	weaveExport = "FS1:1.60.1.70009:hunter:troll:0/5555/5555551:head=12640|level=60|who=Weaver:Skyborne"
	meleeExport = "FS1:1.60.1.70009:hunter:troll:0/5/5555555551:head=12640|level=60|who=Weaver:Skyborne"
)

const weaverPath = "/v1/characters/us/pvp/weaver"

// weaveSwitchedOn is the catalogue after the data change that ships Weave.
func weaveSwitchedOn() map[string]specs.Spec {
	catalogue := maps.Clone(specs.ByKey)
	survival := catalogue["hunter-survival"]
	styles := make([]specs.Style, len(survival.Styles))
	copy(styles, survival.Styles)
	for i := range styles {
		styles[i].Enabled = true
	}
	survival.Styles = styles
	catalogue["hunter-survival"] = survival
	return catalogue
}

// weaverHarness signs in and links a level 60 Survival hunter with export's talents.
func weaverHarness(t *testing.T, export string) *harness {
	t.Helper()
	h := newHarness(t)
	h.svc.Store.Trees = writeHunterTreesFixture(t)
	h.signIn(t, "weaver@example.com")
	var me Me
	h.decode(t, h.do(t, http.MethodGet, "/v1/me", ""), &me)
	linkWithExport(t, h.svc.Store, me.User.ID, "us/pvp/weaver", "us", "pvp", "Weaver", "hunter", "addon", export)
	return h
}

func onlyCharacter(t *testing.T, h *harness) Character {
	t.Helper()
	var me Me
	h.decode(t, h.do(t, http.MethodGet, "/v1/me", ""), &me)
	if len(me.Characters) != 1 {
		t.Fatalf("characters = %+v", me.Characters)
	}
	return me.Characters[0]
}

func playstyleOf(c Character) (string, string) {
	if c.Playstyle == nil {
		return "", c.PlaystyleSource
	}
	return *c.Playstyle, c.PlaystyleSource
}

func status(t *testing.T, res *http.Response) int {
	t.Helper()
	_, _ = io.Copy(io.Discard, res.Body)
	res.Body.Close()
	return res.StatusCode
}

func TestPlaystyleWhileWeaveIsSwitchedOff(t *testing.T) {
	h := weaverHarness(t, weaveExport)
	if got, src := playstyleOf(onlyCharacter(t, h)); got != "melee" || src != "default" {
		t.Fatalf("playstyle = %q (%q); a 0/20/31 split must not infer a disabled weave", got, src)
	}
	if code := status(t, h.do(t, http.MethodPatch, weaverPath, `{"playstyle":"weave"}`)); code != http.StatusUnprocessableEntity {
		t.Fatalf("PATCH weave = %d, want 422 while weave is switched off", code)
	}
	// A weave stored before the gate closed again is ignored on read.
	if _, err := h.svc.Store.Pool.Exec(context.Background(),
		`update characters set playstyle = 'weave' where key = 'us/pvp/weaver'`); err != nil {
		t.Fatal(err)
	}
	if got, src := playstyleOf(onlyCharacter(t, h)); got != "melee" || src != "default" {
		t.Fatalf("playstyle = %q (%q); a stored disabled weave must fall to the default", got, src)
	}
}

func TestPlaystyleRoundTripWithWeaveOn(t *testing.T) {
	h := weaverHarness(t, meleeExport)
	h.svc.Store.Specs = weaveSwitchedOn()
	if got, src := playstyleOf(onlyCharacter(t, h)); got != "melee" || src != "default" {
		t.Fatalf("playstyle = %q (%q), want melee by default", got, src)
	}
	res := h.do(t, http.MethodPatch, weaverPath, `{"playstyle":"weave"}`)
	var saved Character
	h.decode(t, res, &saved)
	if got, src := playstyleOf(saved); got != "weave" || src != "saved" {
		t.Fatalf("PATCH answered %q (%q), want weave saved", got, src)
	}
	if got, src := playstyleOf(onlyCharacter(t, h)); got != "weave" || src != "saved" {
		t.Fatalf("GET /v1/me = %q (%q), want weave saved", got, src)
	}
	// Choosing the default also stores it (section 3.2), and null clears it.
	h.decode(t, h.do(t, http.MethodPatch, weaverPath, `{"playstyle":"melee"}`), &saved)
	if got, src := playstyleOf(saved); got != "melee" || src != "saved" {
		t.Fatalf("PATCH melee = %q (%q), want melee saved", got, src)
	}
	h.decode(t, h.do(t, http.MethodPatch, weaverPath, `{"playstyle":null}`), &saved)
	if got, src := playstyleOf(saved); got != "melee" || src != "default" {
		t.Fatalf("PATCH null = %q (%q), want melee by default", got, src)
	}
	if code := status(t, h.do(t, http.MethodPatch, weaverPath, `{"playstyle":"ranged"}`)); code != http.StatusUnprocessableEntity {
		t.Fatalf("PATCH ranged = %d, want 422", code)
	}
	if code := status(t, h.do(t, http.MethodPatch, weaverPath, `{}`)); code != http.StatusBadRequest {
		t.Fatalf("PATCH {} = %d, want 400", code)
	}
}

func TestPlaystyleInferredFromTalentsWithWeaveOn(t *testing.T) {
	h := weaverHarness(t, weaveExport)
	h.svc.Store.Specs = weaveSwitchedOn()
	if got, src := playstyleOf(onlyCharacter(t, h)); got != "weave" || src != "inferred" {
		t.Fatalf("playstyle = %q (%q), want weave inferred from 0/20/31", got, src)
	}
}

func TestPlaystyleIsOnlyTheOwnersToSet(t *testing.T) {
	h := weaverHarness(t, meleeExport)
	if _, err := h.svc.Store.Pool.Exec(context.Background(),
		`insert into characters (key, region, ruleset, name) values ('us/pvp/stranger', 'us', 'pvp', 'Stranger')`); err != nil {
		t.Fatal(err)
	}
	if code := status(t, h.do(t, http.MethodPatch, "/v1/characters/us/pvp/stranger", `{"playstyle":"melee"}`)); code != http.StatusForbidden {
		t.Fatalf("PATCH a stranger = %d, want 403", code)
	}
}

func TestPlaystyleIsAbsentForASpecWithoutStyles(t *testing.T) {
	h := weaverHarness(t, "FS1:1.60.1.70009:hunter:troll:5555551/5/0:head=12640|level=60|who=Weaver:Skyborne")
	c := onlyCharacter(t, h)
	raw, _ := json.Marshal(c)
	var fields map[string]any
	_ = json.Unmarshal(raw, &fields)
	if _, ok := fields["playstyle"]; ok {
		t.Fatalf("a Beast Mastery hunter carries a playstyle: %s", raw)
	}
	if code := status(t, h.do(t, http.MethodPatch, weaverPath, `{"playstyle":"melee"}`)); code != http.StatusUnprocessableEntity {
		t.Fatalf("PATCH on a spec without styles = %d, want 422", code)
	}
}

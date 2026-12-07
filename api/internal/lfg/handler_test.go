package lfg

import (
	"context"
	"fmt"
	"net/http"
	"strings"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/directory"
	"github.com/jhunthrop/foreversixty/api/internal/events"
	"github.com/jhunthrop/foreversixty/api/internal/schedule"
)

func healer() Input {
	spec := "priest-holy"
	return Input{Role: "healer", Spec: &spec, Timezone: "America/Chicago", Note: "Raided Onyxia every week",
		Availability: []schedule.Slot{{Day: 3, Start: "19:00", End: "23:00"}}}
}

const listingPath = "/v1/characters/us/normal/solenne/lfg"

func TestOnlyTheOwnerWritesTheListing(t *testing.T) {
	h := newHarness(t)
	owner, other := h.user(""), h.user("")
	h.character(owner, "solenne", "priest")
	if w := h.call("PUT", listingPath, other, healer()); w.Code != http.StatusForbidden {
		t.Fatalf("another account: %d %s", w.Code, w.Body)
	}
	if w := h.call("PUT", listingPath, owner, healer()); w.Code != http.StatusOK {
		t.Fatalf("owner: %d %s", w.Code, w.Body)
	}
	if w := h.call("DELETE", listingPath, other, nil); w.Code != http.StatusForbidden {
		t.Fatalf("another account delete: %d", w.Code)
	}
}

func TestNoteOver300CharactersIsRefused(t *testing.T) {
	h := newHarness(t)
	owner := h.user("")
	h.character(owner, "solenne", "priest")
	in := healer()
	in.Note = strings.Repeat("a", 301)
	w := h.call("PUT", listingPath, owner, in)
	if w.Code != http.StatusUnprocessableEntity || !strings.Contains(w.Body.String(), `"note"`) {
		t.Fatalf("301 characters: %d %s", w.Code, w.Body)
	}
	in.Note = strings.Repeat("a", 300)
	if w := h.call("PUT", listingPath, owner, in); w.Code != http.StatusOK {
		t.Fatalf("300 characters: %d %s", w.Code, w.Body)
	}
}

func TestMatchEmailsNeedAVerifiedEmail(t *testing.T) {
	h := newHarness(t)
	owner := h.user("")
	h.character(owner, "solenne", "priest")
	in := healer()
	in.EmailMatches = true
	w := h.call("PUT", listingPath, owner, in)
	if w.Code != http.StatusUnprocessableEntity || !strings.Contains(w.Body.String(), "no_verified_email") {
		t.Fatalf("no email: %d %s", w.Code, w.Body)
	}
	h.exec(`update users set email = 'solenne@example.com' where id = $1`, owner)
	if w := h.call("PUT", listingPath, owner, in); w.Code != http.StatusOK {
		t.Fatalf("with email: %d %s", w.Code, w.Body)
	}
}

func TestExpiredListingsNeverList(t *testing.T) {
	h := newHarness(t)
	owner := h.user("")
	h.character(owner, "solenne", "priest")
	h.list(owner, "us/normal/solenne", healer())
	if got := h.directoryPage("", 0); got.Total != 1 {
		t.Fatalf("fresh listing: total %d", got.Total)
	}
	h.now = h.now.Add(ListingLife + time.Minute)
	if got := h.directoryPage("", 0); got.Total != 0 {
		t.Fatalf("expired listing listed: %+v", got.Players)
	}
	if w := h.call("POST", listingPath+"/refresh", owner, nil); w.Code != http.StatusOK {
		t.Fatalf("refresh: %d %s", w.Code, w.Body)
	}
	if got := h.directoryPage("", 0); got.Total != 1 {
		t.Fatalf("refreshed listing: total %d", got.Total)
	}
}

func TestDirectoryShowsAvailabilityInTheViewersZone(t *testing.T) {
	h := newHarness(t)
	owner := h.user("")
	h.character(owner, "solenne", "priest")
	h.list(owner, "us/normal/solenne", healer())
	// Wednesday 19:00 in Chicago is Thursday 02:00 in Berlin.
	got := h.directoryPage("tz=Europe/Berlin&days=4", 0)
	if got.Total != 1 || got.Players[0].AvailabilityLocal[0] != (schedule.Slot{Day: 4, Start: "02:00", End: "06:00"}) {
		t.Fatalf("berlin: %+v", got.Players)
	}
	if got := h.directoryPage("tz=Europe/Berlin&days=3", 0); got.Total != 0 {
		t.Fatalf("wednesday in berlin matched: %+v", got.Players)
	}
	if w := h.call("GET", "/v1/lfg?role=wizard", 0, nil); w.Code != http.StatusUnprocessableEntity {
		t.Fatalf("bad role: %d", w.Code)
	}
}

func TestDirectoryOptOutDeletesTheListing(t *testing.T) {
	h := newHarness(t)
	owner := h.user("")
	key := h.character(owner, "solenne", "priest")
	h.exec(`update characters set bnet_character_id = 101 where key = $1`, key)
	h.list(owner, key, healer())
	o := &directory.OptOuts{Pool: h.pool}
	if err := o.RemoveOwned(context.Background(), owner, "us", "solenne"); err != nil {
		t.Fatal(err)
	}
	if got := h.directoryPage("", 0); got.Total != 0 {
		t.Fatalf("opted-out character still listed: %+v", got.Players)
	}
}

func TestInviteRules(t *testing.T) {
	h := newHarness(t)
	officer := h.user("")
	g := h.guild("Censored", 2, officer)
	invite := func(key string) int {
		return h.call("POST", fmt.Sprintf("/v1/guilds/%d/lfg-invites", g), officer,
			map[string]string{"character_key": key}).Code
	}
	var keys []string
	for i := range InvitesPerDay + 1 {
		p := h.user("")
		key := h.character(p, fmt.Sprintf("player%c", 'a'+i), "priest")
		h.list(p, key, healer())
		keys = append(keys, key)
	}
	if code := invite(keys[0]); code != http.StatusCreated {
		t.Fatalf("first invite: %d", code)
	}
	if code := invite(keys[0]); code != http.StatusConflict {
		t.Fatalf("second invite inside 30 days: %d", code)
	}
	for _, key := range keys[1:InvitesPerDay] {
		if code := invite(key); code != http.StatusCreated {
			t.Fatalf("invite %s: %d", key, code)
		}
	}
	if code := invite(keys[InvitesPerDay]); code != http.StatusTooManyRequests {
		t.Fatalf("21st invite of the day: %d", code)
	}
	if len(h.events.sent) != InvitesPerDay || h.events.sent[0].Kind != events.LfgInvite ||
		!strings.HasSuffix(h.events.sent[0].Link, "/guild/us/normal/censored/recruit") {
		t.Fatalf("events: %d %+v", len(h.events.sent), h.events.sent[0])
	}
	stranger := h.user("")
	w := h.call("POST", fmt.Sprintf("/v1/guilds/%d/lfg-invites", g), stranger, map[string]string{"character_key": keys[0]})
	if w.Code != http.StatusForbidden {
		t.Fatalf("not an officer: %d", w.Code)
	}
	if got := h.directoryPage("", officer); len(got.InviteFrom) != 1 || got.InviteFrom[0].ID != g {
		t.Fatalf("invite_from: %+v", got.InviteFrom)
	}
}

func TestInviteRefusesACharacterWhoCouldNeverJoin(t *testing.T) {
	h := newHarness(t)
	officer := h.user("")
	g := h.guild("Censored", 2, officer)
	cases := []struct {
		region, ruleset, faction, field string
	}{
		{"us", "normal", "alliance", "faction"},
		{"us", "hardcore", "horde", "ruleset"},
		{"eu", "normal", "horde", "region"},
	}
	for _, c := range cases {
		p := h.user("")
		key := c.region + "/" + c.ruleset + "/solenne"
		h.exec(`insert into characters (key, region, ruleset, name, class, user_id, level, faction)
			values ($1, $2, $3, 'solenne', 'priest', $4, 60, $5)`, key, c.region, c.ruleset, p, c.faction)
		h.list(p, key, healer())
		w := h.call("POST", fmt.Sprintf("/v1/guilds/%d/lfg-invites", g), officer, map[string]string{"character_key": key})
		if w.Code != http.StatusUnprocessableEntity || !strings.Contains(w.Body.String(), `"invite_mismatch"`) ||
			!strings.Contains(w.Body.String(), `"field":"`+c.field+`"`) {
			t.Fatalf("%s: %d %s", key, w.Code, w.Body)
		}
	}
	if len(h.events.sent) != 0 {
		t.Fatalf("a refused invite told the player: %+v", h.events.sent)
	}
	got := h.directoryPage("", officer).InviteFrom
	if len(got) != 1 || got[0].Region != "us" || got[0].Ruleset != "normal" || got[0].Faction == nil || *got[0].Faction != "horde" {
		t.Fatalf("invite_from realm: %+v", got)
	}
}

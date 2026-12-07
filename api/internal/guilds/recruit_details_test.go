package guilds

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/schedule"
)

// patchField answers the PATCH status and, on a 422, the field the error names.
func patchField(t *testing.T, h *httpHarness, path, body string) (int, string) {
	t.Helper()
	res := h.do(http.MethodPatch, path, body)
	raw, _ := io.ReadAll(res.Body)
	res.Body.Close()
	var env struct {
		Error struct {
			Fields map[string]string `json:"fields"`
		} `json:"error"`
	}
	_ = json.Unmarshal(raw, &env)
	for k := range env.Error.Fields {
		return res.StatusCode, k
	}
	return res.StatusCode, ""
}

// Each new field round-trips through PATCH and GET, and a bad one is a 422 naming it.
func TestRecruitDetailsRoundTripAndValidate(t *testing.T) {
	h := newHTTPHarness(t)
	gid, officer := recruitGuild(t, h, "Olympus")
	path := fmt.Sprintf("/v1/guilds/%d/recruit", gid)
	h.as(officer)
	eight := `[{"day":0,"start":"20:00","end":"23:00"},{"day":1,"start":"20:00","end":"23:00"},
		{"day":2,"start":"20:00","end":"23:00"},{"day":3,"start":"20:00","end":"23:00"},
		{"day":4,"start":"20:00","end":"23:00"},{"day":5,"start":"20:00","end":"23:00"},
		{"day":6,"start":"20:00","end":"23:00"},{"day":6,"start":"14:00","end":"17:00"}]`
	for body, field := range map[string]string{
		`{"play_style":"chill"}`:     "play_style",
		`{"loot":"roll"}`:            "loot",
		`{"language":"eng"}`:         "language",
		`{"schedule":` + eight + `}`: "schedule",
		`{"schedule":[{"day":3,"start":"25:00","end":"23:00"}]}`: "schedule",
		`{"schedule":[{"day":7,"start":"20:00","end":"23:00"}]}`: "schedule",
	} {
		if got, named := patchField(t, h, path, body); got != http.StatusUnprocessableEntity || named != field {
			t.Errorf("patch %s = %d naming %q, want 422 naming %s", body, got, named, field)
		}
	}
	body := `{"play_style":"Semi_Hardcore","loot":"loot_council","language":"de",
		"schedule":[{"day":6,"start":"20:00","end":"00:30"},{"day":3,"start":"19:30","end":"23:00"}]}`
	if got, _ := patchField(t, h, path, body); got != http.StatusOK {
		t.Fatalf("patch = %d", got)
	}
	h.as(0)
	var card RecruitCard
	h.data(h.do(http.MethodGet, path, ""), &card)
	if card.PlayStyle == nil || *card.PlayStyle != "semi_hardcore" || card.Loot == nil || *card.Loot != "loot_council" ||
		card.Language != "de" || len(card.Schedule) != 2 || card.Schedule[0].Day != 3 || card.Schedule[1].End != "00:30" {
		t.Fatalf("card = %+v", card)
	}
	h.as(officer)
	if got, _ := patchField(t, h, path, `{"play_style":"","language":""}`); got != http.StatusOK {
		t.Fatalf("clear = %d", got)
	}
	h.as(0)
	h.data(h.do(http.MethodGet, path, ""), &card)
	if card.PlayStyle != nil || card.Language != "en" || card.Loot == nil {
		t.Fatalf("cleared card = %+v", card)
	}
}

// With no raid planned, an open card's schedule stands in for its next three raid times.
func TestRecruitUpcomingFallsBackToTheSchedule(t *testing.T) {
	h := newHTTPHarness(t)
	gid, officer := recruitGuild(t, h, "Olympus")
	path := fmt.Sprintf("/v1/guilds/%d/recruit", gid)
	h.as(officer)
	body := `{"open":true,"schedule":[{"day":2,"start":"20:00","end":"23:00"},{"day":4,"start":"20:00","end":"23:00"}]}`
	if got, _ := patchField(t, h, path, body); got != http.StatusOK {
		t.Fatalf("patch = %d", got)
	}
	h.as(0)
	var card RecruitCard
	h.data(h.do(http.MethodGet, path, ""), &card)
	if len(card.RaidNights.Upcoming) != 3 {
		t.Fatalf("upcoming = %v", card.RaidNights.Upcoming)
	}
	for _, at := range card.RaidNights.Upcoming {
		if d := at.Weekday(); (d != time.Tuesday && d != time.Thursday) || at.Hour() != 20 || !at.After(time.Now()) {
			t.Fatalf("upcoming %v (UTC, no raid zone set)", at)
		}
	}
}

func TestLocalScheduleCrossesMidnightForTheViewer(t *testing.T) {
	utc := time.UTC
	chicago, _ := time.LoadLocation("America/Chicago")
	berlin, _ := time.LoadLocation("Europe/Berlin")
	now := time.Date(2026, 12, 6, 12, 0, 0, 0, utc)
	// Saturday 01:30 UTC is Friday 19:30 in Chicago.
	got := schedule.Local([]RecruitSlot{{Day: 6, Start: "01:30", End: "04:00"}}, utc, chicago, now)
	if len(got) != 1 || got[0] != (RecruitSlot{Day: 5, Start: "19:30", End: "22:00"}) {
		t.Fatalf("chicago = %+v", got)
	}
	// Wednesday 20:00 Chicago is Thursday 03:00 in Berlin.
	got = schedule.Local([]RecruitSlot{{Day: 3, Start: "20:00", End: "23:00"}}, chicago, berlin, now)
	if len(got) != 1 || got[0] != (RecruitSlot{Day: 4, Start: "03:00", End: "06:00"}) {
		t.Fatalf("berlin = %+v", got)
	}
}

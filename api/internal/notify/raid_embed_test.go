package notify

import (
	"strings"
	"testing"
	"time"
)

// onyxiaThursday is a guild in America/Chicago raiding at 20:00 on Thu 10 Dec
// 2026 (02:00 UTC on the 11th), 23 of 40 signed up.
func onyxiaThursday() RaidPosted {
	return RaidPosted{
		GuildName: "Olympus XXVII", Title: "Onyxia's Lair",
		StartsAt: time.Date(2026, 12, 11, 2, 0, 0, 0, time.UTC), Timezone: "America/Chicago",
		RaidURL:  "https://foreversixty.gg/guild/us/normal/olympus-xxvii/raids/7",
		CrestURL: "https://api.foreversixty.gg/v1/guilds/7/crest.webp?v=abc",
		RaidID:   7, Counts: RaidCounts{In: 23}, Size: 40, SizeKnown: true,
	}
}

const (
	wireHead   = `{"username":"Forever Sixty","avatar_url":"https://foreversixty.gg/art/book/seal-400.png","embeds":[`
	wireTail   = `],"allowed_mentions":{"parse":[]}}`
	raidLink   = `"url":"https://foreversixty.gg/guild/us/normal/olympus-xxvii/raids/7",`
	raidFoot   = `"footer":{"text":"Olympus XXVII · Forever Sixty","icon_url":"https://foreversixty.gg/art/book/seal-400.png"},"author":{"name":"Olympus XXVII","icon_url":"https://api.foreversixty.gg/v1/guilds/7/crest.webp?v=abc"},"timestamp":"2026-10-25T18:30:00Z",`
	raidWhen   = `{"name":"When","value":"\u003ct:1796954400:t\u003e (\u003ct:1796954400:R\u003e)","inline":true}`
	raidSigned = `{"name":"Signed up","value":"**23 of 40**","inline":true}`
)

func TestRaidEmbedsMatchTheCopyTable(t *testing.T) {
	moved := RaidChanged{RaidPosted: onyxiaThursday()}
	was := moved.StartsAt
	moved.StartsAt, moved.Was = was.Add(24*time.Hour), &was
	cancelled := RaidChanged{RaidPosted: onyxiaThursday(), Cancelled: true}
	cases := map[string]struct {
		embed Embed
		want  string
	}{
		"posted": {
			RaidPostedEmbed(onyxiaThursday(), fixedFinish),
			`{"title":"Onyxia's Lair · Thu 10 Dec","description":"Sign up on Forever Sixty.",` + raidLink +
				`"fields":[` + raidWhen + `,` + raidSigned + `],` +
				raidFoot + `"color":14201434}`,
		},
		"moved": {
			RaidChangedEmbed(moved, fixedFinish),
			`{"title":"Moved: Onyxia's Lair · Fri 11 Dec","description":"Sign-ups carry over. Check you can still make it.",` +
				raidLink + `"fields":[{"name":"When","value":"\u003ct:1797040800:t\u003e (\u003ct:1797040800:R\u003e)","inline":true},` +
				`{"name":"Was","value":"Thu 10 Dec, 8 pm CST","inline":true},` +
				`` + raidSigned + `],` +
				raidFoot + `"color":14201434}`,
		},
		"cancelled": {
			RaidChangedEmbed(cancelled, fixedFinish),
			`{"title":"Cancelled: Onyxia's Lair · Thu 10 Dec","description":"This raid was cancelled.",` + raidLink +
				`"fields":[{"name":"When","value":"~~\u003ct:1796954400:t\u003e (\u003ct:1796954400:R\u003e)~~","inline":true},` +
				raidSigned + `],` + raidFoot + `"color":15758187}`,
		},
	}
	for name, c := range cases {
		t.Run(name, func(t *testing.T) {
			if got, want := wireOf(t, c.embed), wireHead+c.want+wireTail; got != want {
				t.Fatalf("\n got %s\nwant %s", got, want)
			}
		})
	}
}

func TestRaidPostedEdges(t *testing.T) {
	in := onyxiaThursday()
	in.Title, in.GuildName = "*Ony* @everyone", "Olympus_XXVII"
	in.Counts, in.Timezone, in.CrestURL = RaidCounts{}, "", "/v1/guilds/7/crest.webp?v=abc"
	in.RaidURL = "/guild/us/normal/olympus-xxvii/raids/7"
	e := RaidPostedEmbed(in, fixedFinish)
	if e.URL != "" {
		t.Fatalf("relative raid link posted as url %q", e.URL)
	}
	if e.Title != `\*Ony\* @everyone · Fri 11 Dec` {
		t.Fatalf("escaped title in UTC = %q", e.Title)
	}
	if len(e.Fields) != 2 || e.Fields[1].Value != "None yet" {
		t.Fatalf("fields = %+v", e.Fields)
	}
	if e.Thumbnail != "" {
		t.Fatalf("raid post has a thumbnail %q", e.Thumbnail)
	}
	if e.Author != "Olympus_XXVII" || e.AuthorIcon != "" {
		t.Fatalf("author = %q, icon %q (a relative crest must not post)", e.Author, e.AuthorIcon)
	}
	if e.Footer != "Olympus_XXVII · Forever Sixty" {
		t.Fatalf("footer = %q", e.Footer)
	}
	in.Counts, in.SizeKnown = RaidCounts{In: 12}, false
	if got := RaidPostedEmbed(in, fixedFinish).Fields[1].Value; got != "**12 signed up**" {
		t.Fatalf("unknown size = %q", got)
	}
	in.Title = strings.Repeat("_", 80)
	if got := []rune(RaidPostedEmbed(in, fixedFinish).Title); len(got) > maxTitleRunes {
		t.Fatalf("title %d runes", len(got))
	}
}

func TestRaidPostCarriesTheHeaderImageWhileTheRaidIsAhead(t *testing.T) {
	in := onyxiaThursday()
	if e := RaidPostedEmbed(in, fixedFinish); e.Image != "" {
		t.Fatalf("a post without a header URL carries image %q", e.Image)
	}
	in.HeaderURL = "https://api.forever.test/v1/guilds/7/raids/9/header.png?v=abc"
	if e := RaidPostedEmbed(in, fixedFinish); e.Image != in.HeaderURL {
		t.Fatalf("post image = %q, want %q", e.Image, in.HeaderURL)
	}
	if !strings.Contains(wireOf(t, RaidPostedEmbed(in, fixedFinish)), `"image":{"url":"`+in.HeaderURL+`"}`) {
		t.Fatal("the wire embed has no image")
	}
	for _, state := range []RaidPostState{PostCancelled, PostDone} {
		if e := RaidPostEmbed(RaidPost{RaidPosted: in, State: state}, fixedFinish); e.Image != "" {
			t.Fatalf("state %v carries the header %q", state, e.Image)
		}
	}
	if e := ReportReadyEmbed(ReportReady{RaidPosted: in}, fixedFinish); e.Image != "" {
		t.Fatalf("the report carries the header %q", e.Image)
	}
}

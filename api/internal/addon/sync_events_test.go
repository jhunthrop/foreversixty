package addon

import (
	"context"
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/events"
)

func exportAt(level string) string {
	return "FS1:1.15.8:warrior:orc:0/0/0:1=123|level=" + level
}

func TestSyncEventsLinkOnlyNewCharacters(t *testing.T) {
	exports := []Export{
		{Name: "Kraggor", Region: "us", Ruleset: "normal", Export: exportAt("31")},
		{Name: "Newbie", Region: "us", Ruleset: "normal", Export: exportAt("12")},
	}
	got := SyncEvents(7, map[string]bool{"us/normal/kraggor": true}, exports, "https://foreversixty.gg")
	if len(got) != 1 {
		t.Fatalf("events %+v", got)
	}
	linked := got[0]
	if linked.Kind != events.CharacterLinked || linked.Link != "https://foreversixty.gg/character/us/normal/newbie" ||
		linked.Audience.UserIDs[0] != 7 || linked.DedupeKey != "character.linked:us/normal/newbie" {
		t.Fatalf("linked %+v", linked)
	}
	if err := linked.Validate(); err != nil {
		t.Fatal(err)
	}
}

type syncRecorder struct{ got []events.Event }

func (r *syncRecorder) Publish(_ context.Context, e events.Event) error {
	r.got = append(r.got, e)
	return nil
}

// Through the store: the first sync links, and later syncs across any level tell nothing.
func TestASyncPublishesLinkedOnce(t *testing.T) {
	h := newHarness(t)
	rec := &syncRecorder{}
	svc := &Service{Store: h.store, Events: rec, PublicBaseURL: "https://foreversixty.gg"}
	ctx := context.Background()
	sync := func(level string) {
		exports := []Export{{Name: "Kraggor", Region: "us", Ruleset: "normal", Export: exportAt(level)}}
		n := svc.beforeSync(ctx, h.owner, exports)
		if err := h.store.PutExports(ctx, h.owner, exports); err != nil {
			t.Fatal(err)
		}
		svc.afterSync(ctx, n, exports)
	}
	sync("19")
	sync("21")
	sync("60")
	if len(rec.got) != 1 || rec.got[0].Kind != events.CharacterLinked {
		t.Fatalf("events %+v", rec.got)
	}
}

package addon

import (
	"context"
	"testing"
	"time"
)

type fakeSupport struct {
	since   time.Time
	thanks  []SupportThanks
	rosters []SupportRoster
}

func (f *fakeSupport) Thanks(_ context.Context, _ []string, since time.Time) ([]SupportThanks, error) {
	f.since = since
	return f.thanks, nil
}

func (f *fakeSupport) Rosters(context.Context, []string) ([]SupportRoster, error) {
	return f.rosters, nil
}

func TestSupportMessagesAreFlatAndAddressed(t *testing.T) {
	now := time.Date(2026, 12, 9, 12, 0, 0, 0, time.UTC)
	src := &fakeSupport{
		thanks:  []SupportThanks{{ID: 7, CharacterKey: "us/normal/bow", GuildName: "Caffeine", Boosts: 3}},
		rosters: []SupportRoster{{CharacterKey: "us/normal/bow", GuildName: "Caffeine", Level: 1, Supporters: []string{"Bow", "Smoke"}}},
	}
	s := &Service{Support: src}
	got := s.supportMessages(context.Background(), []string{"us/normal/bow"}, now)
	if len(got) != 2 {
		t.Fatalf("messages = %+v", got)
	}
	thanks, roster := got[0], got[1]
	if thanks.Type != "support_thanks" || thanks.Character != "us/normal/bow" || thanks.SupportID != 7 || thanks.Boosts != 3 ||
		thanks.GuildName != "Caffeine" || thanks.SupportLevel != nil {
		t.Fatalf("thanks = %+v", thanks)
	}
	if roster.Type != "support_roster" || roster.Supporters != "Bow,Smoke" || roster.SupportLevel == nil || *roster.SupportLevel != 1 {
		t.Fatalf("roster = %+v", roster)
	}
	if !src.since.Equal(now.Add(-thanksWindow)) {
		t.Fatalf("since = %v", src.since)
	}
	if (&Service{}).supportMessages(context.Background(), []string{"x"}, now) != nil {
		t.Fatal("no source sends messages")
	}
}

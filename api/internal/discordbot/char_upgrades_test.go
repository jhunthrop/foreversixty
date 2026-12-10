package discordbot

import (
	"strings"
	"testing"
)

// Raid first (ruling 6): a character under 60 has no upgrade list, only the line saying when
// upgrades start.
func TestDiscordUpgradesEmptyBelow60(t *testing.T) {
	card := zulmaraCard()
	card.Character.Level = ref(45)
	sp, ok := specByKey("hunter-marksmanship")
	if !ok {
		t.Fatal("no hunter-marksmanship spec")
	}
	list := (&Service{}).upgrades(card, sp, "alliance")
	if !list.below60 || len(list.items) != 0 || list.band != "" {
		t.Fatalf("level 45 list = %+v", list)
	}
	text := upgradesText(card, list)
	if !strings.HasSuffix(text, "\nUpgrades start at level 60.") {
		t.Fatalf("level 45 text = %q", text)
	}
}

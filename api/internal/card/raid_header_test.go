package card

import "testing"

func raidHeaderSample(faction string) RaidHeaderInput {
	return RaidHeaderInput{Kicker: "OLYMPUS XXVII · US PvP", Title: "Onyxia's Lair",
		When: "40-man · Thu 10 Dec, 8 pm CST", Faction: faction} // the review boards' raid
}

func TestRenderRaidHeaderIs1200x300(t *testing.T) {
	for _, faction := range []string{"horde", "alliance", ""} {
		out, err := RenderRaidHeader(raidHeaderSample(faction))
		if err != nil {
			t.Fatalf("%q: %v", faction, err)
		}
		if w, h := decode(t, out); w != RaidHeaderWidth || h != RaidHeaderHeight {
			t.Fatalf("%q: size %dx%d, want %dx%d", faction, w, h, RaidHeaderWidth, RaidHeaderHeight)
		}
	}
}

func TestRenderRaidHeaderFitsALongTitle(t *testing.T) {
	in := raidHeaderSample("horde")
	in.Title = "Ahn'Qiraj Temple and the Ruins of Ahn'Qiraj together tonight"
	if _, err := RenderRaidHeader(in); err != nil {
		t.Fatal(err)
	}
}

package metrics

import (
	"strings"
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/engine"
	"github.com/jhunthrop/foreversixty/logs/engine/parquet"
	"github.com/jhunthrop/foreversixty/logs/engine/session"
)

// characterSheet is Baelgrim's COMBATANT_INFO, written before the pull, with gear whose
// item level differs from the advanced block's on his lines inside the fight. A live
// report sees it; the fight's Parquet does not carry its payload.
const characterSheet = `12/9 22:00:05.000  COMBATANT_INFO,Player-4184-000000A1,0,1180,88,2790,72,0,0,0,241,241,241,0,0,610,610,610,0,52,880,880,720,4120,73,(202751,262111,215568,199045,203177,206315,202572),(0,3733,3616,3615),[0,1,[],[],[]],[(175850,150,(),(6788,1487,6646),()),(175885,150,(),(6788,1487,6646),())],[Player-4184-000000A2,17,Player-4184-000000A1,871],184,0,0,0
`

// trailingWindow is a damage tick inside the two seconds the segmenter keeps an encounter
// open after ENCOUNTER_END, then a hostile hit past it, which closes the encounter.
const trailingWindow = `12/9 22:00:40.700  SPELL_DAMAGE,Player-4184-000000A3,"Morrowlyn-Nightslayer",0x512,0x0,Creature-0-2085-2284-7855-169753-0000AA0001,"Hollow Sentinel",0xa48,0x0,116,"Frostbolt",0x10,Creature-0-2085-2284-7855-169753-0000AA0001,0000000000000000,21320,44000,612,0,1955,0,0,0,0,0,-1487.02,6409.71,1675,1.2044,45,1484,1390,-1,16,0,0,0,1,nil,nil
12/9 22:00:50.000  SPELL_DAMAGE,Player-4184-000000A3,"Morrowlyn-Nightslayer",0x512,0x0,Creature-0-2085-2284-7855-169753-0000BB0002,"Hollow Sentinel",0xa48,0x0,116,"Frostbolt",0x10,Creature-0-2085-2284-7855-169753-0000BB0002,0000000000000000,41320,44000,612,0,1955,0,0,0,0,0,-1487.02,6409.71,1675,1.2044,45,1484,1390,-1,16,0,0,0,1,nil,nil
`

// liveLog is the fixture night as a live report sees it: a character sheet before the
// pull and a trailing window the next pull's first hit closes.
func liveLog(t *testing.T) []byte {
	t.Helper()
	log := string(engine.FixtureLog())
	zone := "\"Blackrock Spire\",8\n"
	if !strings.Contains(log, zone) || !strings.HasSuffix(log, "\n") {
		t.Fatal("the fixture log no longer has the shape this test splices into")
	}
	log = strings.Replace(log, zone, zone+characterSheet, 1)
	return []byte(log + trailingWindow)
}

// TestTheCompanionsRowsVerifyAgainstTheRebuild is report intw7rravd2v's night in
// miniature: the rows a companion derives from its live session must verify against the
// rows the ingest rebuilds from the same fight's Parquet.
func TestTheCompanionsRowsVerifyAgainstTheRebuild(t *testing.T) {
	s := session.New(engine.SessionOptions("rpt", engine.FixtureBase, true))
	res, err := s.Feed(liveLog(t), 0)
	if err != nil {
		t.Fatal(err)
	}
	if len(res.Closed) == 0 || res.Closed[0].Fight.EncounterID != 9001 {
		t.Fatalf("closed = %d fights, want the encounter closed by the hit past its window", len(res.Closed))
	}
	c := res.Closed[0]
	pq, err := parquet.Marshal(c.Events)
	if err != nil {
		t.Fatal(err)
	}
	events, err := parquet.Unmarshal(pq)
	if err != nil {
		t.Fatal(err)
	}
	f, rebuilt, err := engine.Rebuild(c.Fight.Index, engine.Header{
		EncounterID: c.Fight.EncounterID, Difficulty: c.Fight.Difficulty,
		Size: c.Fight.Size, Kill: c.Fight.Kill,
	}, events)
	if err != nil {
		t.Fatal(err)
	}
	posted, derived := Derive(c.Fight, c.Summary), Derive(f, rebuilt)
	if !differentItemLevels(posted, derived) {
		t.Fatal("the fixture must give the character sheet and the advanced block different item levels")
	}
	if err := Compare(posted, derived); err != nil {
		t.Fatalf("an honest companion's rows must verify: %v", err)
	}
}

func differentItemLevels(posted, derived []Row) bool {
	for i := range posted {
		if posted[i].Ilvl != 0 && derived[i].Ilvl != 0 && posted[i].Ilvl != derived[i].Ilvl {
			return true
		}
	}
	return false
}

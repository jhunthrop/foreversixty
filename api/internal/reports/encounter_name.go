package reports

import (
	"strings"
	"unicode"
	"unicode/utf8"

	"github.com/jhunthrop/foreversixty/logs/engine/summary"
)

// maxEncounterName is the longest encounter name a bundle may set; the longest boss name in
// the game is under sixty characters.
const maxEncounterName = 80

// postedEncounterName is the encounter name a live bundle's summary carries (ENCOUNTER_START's,
// summary.Summary.EncounterName), or "" when it carries none a player could read: empty, too
// long, or holding control characters. "" leaves the fight to engine.NameFromEvents.
//
// The name is display text only: it decides no ranking bracket (the encounter id does), and
// the raw-sample check re-reads the log text the bundle came from.
func postedEncounterName(s summary.Summary) string {
	name := strings.TrimSpace(s.EncounterName)
	if name == "" || utf8.RuneCountInString(name) > maxEncounterName || !utf8.ValidString(name) {
		return ""
	}
	if strings.IndexFunc(name, unicode.IsControl) >= 0 {
		return ""
	}
	return name
}

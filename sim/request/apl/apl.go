// Package apl carries every written spec's default rotation (the generated
// <spec>.apl.json files beside this one, `make apl-sync`) and reads them
// without the engine, so engine-free modules such as the api can use them.
// sim/request embeds the same files for the engine; this package is their
// engine-free reader.
package apl

import (
	"embed"
	"encoding/json"
	"fmt"
	"sort"
)

//go:embed *.apl.json
var files embed.FS

// CastSpellIDs is every spell id spec's embedded rotation names in a
// castSpell action, at the ranks it was authored at, sorted ascending with
// no duplicates. The log coach's F5 reads it for the ranks the site's own
// rotation casts. A spec with no embedded rotation is an error naming it.
func CastSpellIDs(spec string) ([]int, error) {
	b, err := files.ReadFile(spec + ".apl.json")
	if err != nil {
		return nil, fmt.Errorf("apl: no embedded rotation for spec %s: %w", spec, err)
	}
	var tree any
	if err := json.Unmarshal(b, &tree); err != nil {
		return nil, fmt.Errorf("apl: parsing the embedded rotation for spec %s: %w", spec, err)
	}
	found := map[int]bool{}
	ExtractCastSpellIDs(tree, found)
	ids := make([]int, 0, len(found))
	for id := range found {
		ids = append(ids, id)
	}
	sort.Ints(ids)
	return ids, nil
}

// ExtractCastSpellIDs adds to out every spell id node (a decoded rotation,
// or any part of one) names in a castSpell action.
func ExtractCastSpellIDs(node any, out map[int]bool) {
	switch v := node.(type) {
	case map[string]any:
		if cs, ok := v["castSpell"].(map[string]any); ok {
			if sid, ok := cs["spellId"].(map[string]any); ok {
				if raw, ok := sid["spellId"].(float64); ok {
					out[int(raw)] = true
				}
			}
		}
		for _, child := range v {
			ExtractCastSpellIDs(child, out)
		}
	case []any:
		for _, child := range v {
			ExtractCastSpellIDs(child, out)
		}
	}
}

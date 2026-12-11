// logs/engine/units/slug.go
package units

// SpecSlug turns a roster row's display class/spec ("Warrior", "Protection") into the
// slug the curated tables use ("warrior-protection"): lowercase, spaces to hyphens. It picks
// which curated file to load, never scoring math.
func SpecSlug(class, spec string) string {
	return toSlug(class) + "-" + toSlug(spec)
}

func toSlug(s string) string {
	b := make([]byte, 0, len(s))
	for i := 0; i < len(s); i++ {
		c := s[i]
		switch {
		case c == ' ':
			b = append(b, '-')
		case c >= 'A' && c <= 'Z':
			b = append(b, c+('a'-'A'))
		default:
			b = append(b, c)
		}
	}
	return string(b)
}

// specAliases maps a spec slug as the combat log names it (RetailSpecName gives retail
// names) onto the slug the build data keys specs by (data/curated/stat-weights.json,
// data/builds/<build>/bis/<spec>.json). With it every Classic class/spec pair
// RetailSpecName can produce resolves to one of the data's 28 spec slugs;
// api/internal/rating's TestEveryLoggedClassicSpecResolvesToADataSpec holds that.
var specAliases = map[string]string{
	"rogue-outlaw":   "rogue-combat",
	"druid-guardian": "druid-feral-bear",
}

// DataSpecSlug is the build data's spec slug ("warrior-arms") for a logged class and spec
// ("Warrior", "Arms"): the key of the consumable presets and of the loot the addon inbox
// prices. Empty when either is.
func DataSpecSlug(class, spec string) string {
	if class == "" || spec == "" {
		return ""
	}
	slug := SpecSlug(class, spec)
	if alias, ok := specAliases[slug]; ok {
		return alias
	}
	return slug
}

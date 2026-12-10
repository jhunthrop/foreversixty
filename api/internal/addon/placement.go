package addon

import (
	"context"
	"fmt"
	"strings"

	"github.com/jhunthrop/foreversixty/api/internal/character"
	"github.com/jhunthrop/foreversixty/api/internal/trees"
)

// placedExport is one export with the character it belongs to settled.
type placedExport struct {
	Export
	key, region, ruleset string
}

// placeExports settles the character each export of a batch belongs to, one per character.
//
// The ruleset comes from the realm the addon saved (character.RulesetNamed). A realm that names
// none - the 1.60.1.71309 client answers GetRealmName() with "", so every record it saves has an
// empty realm - is the owner's one character of that region and name, when exactly one exists;
// otherwise the API's default mapping (character.RulesetFromRealm) stands, and nothing is
// guessed. Without this a realm-less export of a PvP character filed itself under Normal beside
// it, and the PvP character kept showing an export weeks old.
//
// Two records naming one character (the record an older client saved under the realm, and the
// realm-less one the current client saves) keep the export of the newer client build; on a tie
// or an unreadable build the later record wins, as a plain overwrite always did.
func (s *Store) placeExports(ctx context.Context, userID int64, exports []Export) ([]placedExport, error) {
	out := make([]placedExport, 0, len(exports))
	at := map[string]int{}
	for _, e := range exports {
		p, err := s.placeExport(ctx, userID, e)
		if err != nil {
			return nil, err
		}
		i, seen := at[p.key]
		if !seen {
			at[p.key] = len(out)
			out = append(out, p)
			continue
		}
		if !exportOlder(p.Export.Export, out[i].Export.Export) {
			out[i] = p
		}
	}
	return out, nil
}

func (s *Store) placeExport(ctx context.Context, userID int64, e Export) (placedExport, error) {
	region := strings.ToLower(e.Region)
	ruleset, named := character.RulesetNamed(e.Ruleset)
	if !named {
		owned, err := s.ownedRuleset(ctx, userID, region, e.Name)
		if err != nil {
			return placedExport{}, err
		}
		ruleset = owned
		if ruleset == "" {
			ruleset = character.RulesetFromRealm(e.Ruleset, "")
		}
	}
	return placedExport{Export: e, key: character.Key(region, ruleset, e.Name), region: region, ruleset: ruleset}, nil
}

// ownedRuleset is the ruleset of userID's one character of region and name, "" when the
// account holds none or more than one. When several exist but exactly one came from Battle.net,
// that one is the character: the others are copies an earlier realm-less export filed under the
// default ruleset, and an export must not keep feeding a copy.
func (s *Store) ownedRuleset(ctx context.Context, userID int64, region, name string) (string, error) {
	rows, err := s.Pool.Query(ctx,
		`select ruleset from characters
		  where user_id = $1 and region = $2 and split_part(key, '/', 3) = $3
		    and (source = 'bnet' or not exists (
		          select 1 from characters b
		           where b.user_id = $1 and b.region = $2 and split_part(b.key, '/', 3) = $3
		             and b.source = 'bnet'))
		  limit 2`, userID, region, character.Slug(name))
	if err != nil {
		return "", fmt.Errorf("addon: owned ruleset of %s: %w", name, err)
	}
	defer rows.Close()
	var found []string
	for rows.Next() {
		var ruleset string
		if err := rows.Scan(&ruleset); err != nil {
			return "", fmt.Errorf("addon: owned ruleset of %s: %w", name, err)
		}
		found = append(found, ruleset)
	}
	if err := rows.Err(); err != nil {
		return "", fmt.Errorf("addon: owned ruleset of %s: %w", name, err)
	}
	if len(found) != 1 {
		return "", nil
	}
	return found[0], nil
}

// exportOlder reports whether export a was made on an older client build than b. Either build
// unreadable as a client build is not older: the caller's order decides.
func exportOlder(a, b string) bool {
	left, okA := ParseFS1Build(a)
	right, okB := ParseFS1Build(b)
	if !okA || !okB || !trees.IsClientBuild(left) || !trees.IsClientBuild(right) {
		return false
	}
	return trees.CompareVersions(left, right) < 0
}

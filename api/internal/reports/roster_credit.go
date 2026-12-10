package reports

import (
	"context"
	"fmt"
	"strings"
	"unicode"

	"github.com/jhunthrop/foreversixty/api/internal/character"
	"github.com/jhunthrop/foreversixty/api/internal/metrics"
)

// OwnedCharacter is one character the report's owner holds: a characters row whose user_id
// is the owner (Battle.net import, claim or addon sync all write that column, and only the
// account's own verified paths ever set it).
type OwnedCharacter struct {
	Key, Region, Ruleset, Name, RealmName string
}

// OwnedCharacters lists the characters userID holds, with the realm a Battle.net import read
// for each (empty when no import has).
func (s *Store) OwnedCharacters(ctx context.Context, userID int64) ([]OwnedCharacter, error) {
	rows, err := s.Pool.Query(ctx,
		`select key, region, ruleset, name, coalesce(realm_name, '')
		   from characters where user_id = $1`, userID)
	if err != nil {
		return nil, fmt.Errorf("reports: owned characters of %d: %w", userID, err)
	}
	defer rows.Close()
	var out []OwnedCharacter
	for rows.Next() {
		var c OwnedCharacter
		if err := rows.Scan(&c.Key, &c.Region, &c.Ruleset, &c.Name, &c.RealmName); err != nil {
			return nil, fmt.Errorf("reports: scan owned character: %w", err)
		}
		out = append(out, c)
	}
	return out, rows.Err()
}

// creditFromRoster credits a report that names no logging character to its owner's character
// when exactly one player of a stored fight's roster (the rebuild's own metrics rows, one per
// player, named as the log names them) is one of the owner's characters. The
// companion credits through the addon's SavedVariables, which WoW writes only on logout or
// /reload, so a character the addon has never saved would otherwise stay uncredited until
// the player logs out. It writes through CreditLogger, the same column the companion's PATCH
// and a whole-file upload's credit set, so rankings, completion's guild attribution and the
// activity feed read it exactly as they read theirs. Zero or several matches credit nothing,
// and a report that already names a character keeps it.
//
// Best-effort: a failure is logged and the upload goes on uncredited. It returns the report
// as it now stands, so the rest of this fight is keyed under the credited character's realm.
func (i *Ingest) creditFromRoster(ctx context.Context, rep Report, roster []metrics.Row) Report {
	if rep.LoggingCharacter != nil || rep.OwnerID == nil || len(roster) == 0 {
		return rep
	}
	players := make([]string, 0, len(roster))
	for _, row := range roster {
		players = append(players, row.Name)
	}
	owned, err := i.Store.OwnedCharacters(ctx, *rep.OwnerID)
	if err != nil {
		i.logger().Error("ingest", "op", "roster credit", "report", rep.ID, "err", err)
		return rep
	}
	key, ok := rosterMatch(players, owned)
	if !ok {
		return rep
	}
	if err := i.Store.CreditLogger(ctx, rep.ID, key); err != nil {
		i.logger().Error("ingest", "op", "roster credit", "report", rep.ID, "err", err)
		return rep
	}
	i.logger().Info("ingest", "op", "roster credit", "report", rep.ID, "character", key)
	rep.LoggingCharacter = &key
	return rep
}

// rosterMatch is the one owned character the roster's players name, and ok false when none
// does or more than one could: two players who are both the owner's, or one player who could
// be either of two of the owner's characters. Nothing is guessed.
func rosterMatch(players []string, owned []OwnedCharacter) (string, bool) {
	seen := map[string]bool{}
	match := ""
	for _, unit := range players {
		if seen[unit] {
			continue
		}
		seen[unit] = true
		for _, c := range owned {
			if !unitIs(unit, c) {
				continue
			}
			if match != "" {
				return "", false
			}
			match = c.Key
		}
	}
	return match, match != ""
}

// unitIs reports whether a combat log unit is character c: the same name, under c's ruleset
// and region wherever the unit names its own (KeyFromUnit), and a realm that says so - one
// that spells the ruleset (the launch client's "PvP-US", the beta's "ClassicBetaPvP"), or
// else the realm a Battle.net import read for c. A unit with no realm is never matched.
func unitIs(unit string, c OwnedCharacter) bool {
	if character.KeyFromUnit(c.Region, c.Ruleset, unit) != c.Key {
		return false
	}
	_, realm := character.SplitUnit(unit)
	if _, named := character.RulesetNamed(realm); named {
		return true
	}
	return realm != "" && foldRealm(realm) == foldRealm(c.RealmName)
}

// foldRealm is a realm name as the combat log normalises it: no spaces or punctuation, and
// case folded, so "Night Slayer" and "NightSlayer" are one realm.
func foldRealm(realm string) string {
	return strings.Map(func(r rune) rune {
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			return unicode.ToLower(r)
		}
		return -1
	}, realm)
}

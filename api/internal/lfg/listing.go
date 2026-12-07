// api/internal/lfg/listing.go
//
// Looking for guild (plan 2026-12-06-looking-for-guild): a player's opt-in listing for one of
// their characters, its rules and the one place its input is checked. A listing lives 30 days
// after its last update unless refreshed; switching it off deletes it.
package lfg

import (
	"errors"
	"regexp"
	"slices"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jhunthrop/foreversixty/api/internal/guilds"
	"github.com/jhunthrop/foreversixty/api/internal/raidspec"
	"github.com/jhunthrop/foreversixty/api/internal/schedule"
)

const (
	// ListingLife is how long a listing shows after its last update or refresh.
	ListingLife = 30 * 24 * time.Hour
	// NoteMax bounds the player's note in characters (the 0115 check holds the same).
	NoteMax = 300
	// AvailabilityMax is the most weekly windows a listing carries, one a day.
	AvailabilityMax = 7
	defaultLanguage = "en"
)

// Roles are the roles a listing names, the directory's role filter's words.
var Roles = []string{"tank", "healer", "damage"}

var languageCode = regexp.MustCompile(`^[a-z]{2}$`)

// ErrInvalid is input that breaks a rule; Field names it for the editor.
type ErrInvalid struct{ Field, Rule string }

func (e ErrInvalid) Error() string { return "lfg: invalid " + e.Field + ": " + e.Rule }

// Sentinel outcomes the handlers turn into statuses.
var (
	ErrNotYours         = errors.New("lfg: not a character of this account")
	ErrNoListing        = errors.New("lfg: the character is not looking for a guild")
	ErrNoVerifiedEmail  = errors.New("lfg: match emails need a verified email")
	ErrNotOfficer       = errors.New("lfg: not an officer of a recruiting guild")
	ErrAlreadyInvited   = errors.New("lfg: invited inside the last 30 days")
	ErrInviteBudget     = errors.New("lfg: the guild's invites for today are spent")
	ErrUnknownMailToken = errors.New("lfg: unknown unsubscribe token")
)

// ErrInviteMismatch is an invite to a character who could never join the guild: Field names the
// first realm fact they do not share ("region", "ruleset" or "faction").
type ErrInviteMismatch struct{ Field string }

func (e ErrInviteMismatch) Error() string {
	return "lfg: the character's " + e.Field + " is not the guild's"
}

// Input is the editor's body for PUT .../lfg.
type Input struct {
	Role         string          `json:"role"`
	Spec         *string         `json:"spec"`
	Availability []schedule.Slot `json:"availability"`
	// Timezone is the IANA zone the availability is in, the player's own.
	Timezone     string  `json:"timezone"`
	Note         string  `json:"note"`
	Language     string  `json:"language"`
	PlayStyle    *string `json:"play_style"`
	EmailMatches bool    `json:"email_matches"`
}

// Listing is one stored listing.
type Listing struct {
	CharacterKey string          `json:"character_key"`
	UserID       int64           `json:"-"`
	Role         string          `json:"role"`
	Spec         *string         `json:"spec"`
	Availability []schedule.Slot `json:"availability"`
	Timezone     string          `json:"timezone"`
	Note         string          `json:"note"`
	Language     string          `json:"language"`
	PlayStyle    *string         `json:"play_style"`
	EmailMatches bool            `json:"email_matches"`
	UpdatedAt    time.Time       `json:"updated_at"`
	ExpiresAt    time.Time       `json:"expires_at"`
}

// Validate checks in against the character's class and answers the listing to store.
func (in Input) Validate(class string) (Listing, error) {
	out := Listing{Role: strings.ToLower(strings.TrimSpace(in.Role)), Timezone: in.Timezone,
		Note: strings.TrimSpace(in.Note), EmailMatches: in.EmailMatches}
	if !slices.Contains(Roles, out.Role) {
		return Listing{}, ErrInvalid{"role", "tank, healer or damage"}
	}
	if utf8.RuneCountInString(out.Note) > NoteMax {
		return Listing{}, ErrInvalid{"note", "at most 300 characters"}
	}
	if out.Timezone == "" {
		out.Timezone = "UTC"
	}
	if _, ok := schedule.ParseZone(out.Timezone); !ok {
		return Listing{}, ErrInvalid{"timezone", "an IANA time zone such as America/Chicago"}
	}
	slots, err := schedule.Normalize(in.Availability, AvailabilityMax)
	var bad schedule.ErrSlot
	if errors.As(err, &bad) {
		return Listing{}, ErrInvalid{"availability", bad.Rule}
	}
	out.Availability = slots
	if out.Spec, err = validSpec(in.Spec, class); err != nil {
		return Listing{}, err
	}
	if out.Language, err = validLanguage(in.Language); err != nil {
		return Listing{}, err
	}
	if out.PlayStyle, err = validPlayStyle(in.PlayStyle); err != nil {
		return Listing{}, err
	}
	return out, nil
}

func validSpec(v *string, class string) (*string, error) {
	if v == nil || strings.TrimSpace(*v) == "" {
		return nil, nil
	}
	sp, ok := raidspec.ByKey(strings.TrimSpace(*v))
	if !ok || (class != "" && sp.Class != class) {
		return nil, ErrInvalid{"spec", "a spec of this character's class, such as priest-holy"}
	}
	return &sp.Key, nil
}

func validLanguage(v string) (string, error) {
	s := strings.ToLower(strings.TrimSpace(v))
	if s == "" {
		return defaultLanguage, nil
	}
	if !languageCode.MatchString(s) {
		return "", ErrInvalid{"language", "a two-letter language code like en"}
	}
	return s, nil
}

func validPlayStyle(v *string) (*string, error) {
	if v == nil || strings.TrimSpace(*v) == "" {
		return nil, nil
	}
	s := strings.ToLower(strings.TrimSpace(*v))
	if !slices.Contains(guilds.RecruitPlayStyles, s) {
		return nil, ErrInvalid{"play_style", strings.Join(guilds.RecruitPlayStyles, ", ")}
	}
	return &s, nil
}

// api/internal/auth/playstyle_handler.go
//
// PATCH /v1/characters/{region}/{ruleset}/{name}: the owner stores the character's playstyle
// (design/specs/2026-12-07-survival-playstyles.md section 9.4), `{"playstyle": "weave"}`, or
// clears it with null so it is inferred again. Validated against the spec catalogue's styles:
// an unknown id, a style not shipped yet (Enabled false) or one below the character's level is
// refused. It answers the character as GET /v1/me carries it, playstyle resolved.
package auth

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strings"

	"github.com/jhunthrop/foreversixty/api/internal/character"
	"github.com/jhunthrop/foreversixty/api/internal/httpx"
	"github.com/jhunthrop/foreversixty/api/internal/playstyle"
)

// errNoStyledSpec refuses a playstyle for a character whose spec is unknown or has none.
var errNoStyledSpec = errors.New("auth: the character's spec has no playstyles")

// PlaystyleInput is PATCH /v1/characters/{region}/{ruleset}/{name}'s body. Playstyle is
// required; JSON null clears the stored choice.
type PlaystyleInput struct {
	Playstyle json.RawMessage `json:"playstyle"`
}

// value is the requested style, nil for null; ok is false for an absent or non-string field.
func (in PlaystyleInput) value() (*string, bool) {
	if len(in.Playstyle) == 0 {
		return nil, false
	}
	if bytes.Equal(bytes.TrimSpace(in.Playstyle), []byte("null")) {
		return nil, true
	}
	var style string
	if err := json.Unmarshal(in.Playstyle, &style); err != nil {
		return nil, false
	}
	return &style, true
}

// SetPlaystyle stores value (nil clears it) on userID's character key after validating it
// against the character's spec, and returns the character re-read with its playstyle resolved.
func (s *Store) SetPlaystyle(ctx context.Context, userID int64, key string, value *string) (Character, error) {
	owned, err := s.OwnsCharacter(ctx, userID, key)
	if err != nil {
		return Character{}, err
	}
	if !owned {
		return Character{}, ErrNotYourCharacter
	}
	current, err := s.CharactersByKeys(ctx, []string{key})
	if err != nil {
		return Character{}, err
	}
	if len(current) != 1 || current[0].styledSpec == "" {
		return Character{}, errNoStyledSpec
	}
	if value != nil {
		level := 0
		if current[0].Level != nil {
			level = *current[0].Level
		}
		if err := playstyle.Validate(s.catalogue()[current[0].styledSpec], level, *value); err != nil {
			return Character{}, err
		}
	}
	if _, err := s.Pool.Exec(ctx,
		`update characters set playstyle = $3 where key = $1 and user_id = $2`, key, userID, value); err != nil {
		return Character{}, fmt.Errorf("auth: set playstyle: %w", err)
	}
	updated, err := s.CharactersByKeys(ctx, []string{key})
	if err != nil || len(updated) != 1 {
		return Character{}, fmt.Errorf("auth: re-read character after playstyle: %w", err)
	}
	return updated[0], nil
}

func (s *Service) patchCharacter(w http.ResponseWriter, r *http.Request) {
	region, ruleset := strings.ToLower(r.PathValue("region")), strings.ToLower(r.PathValue("ruleset"))
	slug := character.Slug(r.PathValue("name"))
	if !character.ValidRegion(region) || !character.ValidRuleset(ruleset) || !character.ValidSlug(slug) {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such character", nil)
		return
	}
	var in PlaystyleInput
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxAuthBody)).Decode(&in); err != nil {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "body must be JSON", nil)
		return
	}
	value, ok := in.value()
	if !ok {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "nothing to change",
			map[string]string{"playstyle": "a playstyle id or null"})
		return
	}
	c, err := s.Store.SetPlaystyle(r.Context(), ActorFrom(r.Context()).UserID, region+"/"+ruleset+"/"+slug, value)
	switch {
	case err == nil:
		httpx.CachePrivate(w)
		httpx.WriteOK(w, r, http.StatusOK, c)
	case errors.Is(err, ErrNotYourCharacter):
		httpx.WriteError(w, r, http.StatusForbidden, "forbidden", "that is not one of your characters", nil)
	case errors.Is(err, errNoStyledSpec), errors.Is(err, playstyle.ErrNoStyles),
		errors.Is(err, playstyle.ErrUnknown), errors.Is(err, playstyle.ErrDisabled),
		errors.Is(err, playstyle.ErrBelowLevel):
		httpx.WriteError(w, r, http.StatusUnprocessableEntity, "invalid", "that playstyle is not available",
			map[string]string{"playstyle": playstyleRule(err)})
	default:
		s.fail(w, r, "playstyle", err, "could not change that character just now")
	}
}

// playstyleRule is the field rule a refused playstyle answers with.
func playstyleRule(err error) string {
	switch {
	case errors.Is(err, playstyle.ErrDisabled):
		return "not available yet"
	case errors.Is(err, playstyle.ErrBelowLevel):
		return "above the character's level"
	case errors.Is(err, playstyle.ErrUnknown):
		return "one of the spec's playstyles"
	default:
		return "the character's spec has no playstyles"
	}
}

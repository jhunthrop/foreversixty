// Package raidbuilds reads data/curated/raid-builds.json: each spec's
// level 60 raid build (an FS1 code), its stat priority, its two
// recommended races and, for specs with playstyles, each style's build and
// stat priority. The raid BiS ranker, dps-per-point and the sim's default
// build read it; it replaced the guide frontmatter these fields lived in
// (docs/superpowers/specs/2026-12-10-raid-first-design.md, Coupling 1).
package raidbuilds

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"sort"
)

// fileName is raid-builds.json's name under data/curated.
const fileName = "raid-builds.json"

// Style is one playstyle's raid build and stat priority.
type Style struct {
	Build        string   `json:"build"`
	StatPriority []string `json:"statPriority"`
}

// Build is one spec's raid build entry.
type Build struct {
	Build            string           `json:"build"`
	StatPriority     []string         `json:"statPriority"`
	RecommendedRaces []string         `json:"recommendedRaces"`
	Styles           map[string]Style `json:"styles,omitempty"`
}

// Load reads and validates raid-builds.json under repoRoot. A spec or style
// with no build is an error naming it.
func Load(repoRoot string) (map[string]Build, error) {
	path := filepath.Join(repoRoot, "data", "curated", fileName)
	b, err := os.ReadFile(path)
	if err != nil {
		return nil, fmt.Errorf("raidbuilds: reading %s: %w", path, err)
	}
	var builds map[string]Build
	if err := json.Unmarshal(b, &builds); err != nil {
		return nil, fmt.Errorf("raidbuilds: parsing %s: %w", path, err)
	}
	if err := validate(builds); err != nil {
		return nil, fmt.Errorf("raidbuilds: %s: %w", path, err)
	}
	return builds, nil
}

func validate(builds map[string]Build) error {
	for _, spec := range sortedKeys(builds) {
		entry := builds[spec]
		if entry.Build == "" {
			return fmt.Errorf("spec %s has no build", spec)
		}
		for _, style := range sortedKeys(entry.Styles) {
			if entry.Styles[style].Build == "" {
				return fmt.Errorf("spec %s style %s has no build", spec, style)
			}
		}
	}
	return nil
}

func sortedKeys[V any](m map[string]V) []string {
	keys := make([]string, 0, len(m))
	for k := range m {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	return keys
}

// lookup loads the file and returns spec's entry, or an error naming spec.
func lookup(repoRoot, spec string) (Build, error) {
	builds, err := Load(repoRoot)
	if err != nil {
		return Build{}, err
	}
	entry, ok := builds[spec]
	if !ok {
		return Build{}, fmt.Errorf("raidbuilds: no raid build for spec %s", spec)
	}
	return entry, nil
}

// DefaultBuild is the build the sim and the ranker use for spec when no
// style is asked for: the default style's build when the spec has one in
// raid-builds.json, else the top-level build. The default style comes from
// data/curated/specs.json (the style marked "default").
func DefaultBuild(repoRoot, spec string) (string, error) {
	entry, err := lookup(repoRoot, spec)
	if err != nil {
		return "", err
	}
	style, err := defaultStyle(repoRoot, spec)
	if err != nil {
		return "", err
	}
	if s, ok := entry.Styles[style]; ok && style != "" {
		return s.Build, nil
	}
	return entry.Build, nil
}

// StyleBuild is style's raid build for spec. A spec with no entry for the
// style is an error naming both.
func StyleBuild(repoRoot, spec, style string) (string, error) {
	entry, err := lookup(repoRoot, spec)
	if err != nil {
		return "", err
	}
	s, ok := entry.Styles[style]
	if !ok {
		return "", fmt.Errorf("raidbuilds: spec %s has no raid build for style %s", spec, style)
	}
	return s.Build, nil
}

// Races is spec's two recommended races, as race slugs.
func Races(repoRoot, spec string) ([]string, error) {
	entry, err := lookup(repoRoot, spec)
	if err != nil {
		return nil, err
	}
	return append([]string(nil), entry.RecommendedRaces...), nil
}

// specStyles is the part of one data/curated/specs.json row defaultStyle reads.
type specStyles struct {
	Spec   string `json:"spec"`
	Styles []struct {
		ID      string `json:"id"`
		Default bool   `json:"default"`
	} `json:"styles"`
}

// defaultStyle is spec's default style id from specs.json, or "" when the
// spec has no styles.
func defaultStyle(repoRoot, spec string) (string, error) {
	path := filepath.Join(repoRoot, "data", "curated", "specs.json")
	b, err := os.ReadFile(path)
	if err != nil {
		return "", fmt.Errorf("raidbuilds: reading %s: %w", path, err)
	}
	var rows []specStyles
	if err := json.Unmarshal(b, &rows); err != nil {
		return "", fmt.Errorf("raidbuilds: parsing %s: %w", path, err)
	}
	for _, row := range rows {
		if row.Spec != spec {
			continue
		}
		for _, s := range row.Styles {
			if s.Default {
				return s.ID, nil
			}
		}
		return "", nil
	}
	return "", nil
}

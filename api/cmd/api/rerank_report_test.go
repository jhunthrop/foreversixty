package main

import (
	"strings"
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/config"
)

func TestParseRerankFlagsRequiresAReportAndDefaultsToADryRun(t *testing.T) {
	if _, err := parseRerankFlags(nil); err == nil || !strings.Contains(err.Error(), "--report") {
		t.Fatalf("no --report should refuse, got %v", err)
	}
	if _, err := parseRerankFlags([]string{"--report"}); err == nil {
		t.Fatal("--report without a value should refuse")
	}
	if _, err := parseRerankFlags([]string{"--report", "intw7rravd2v", "--all"}); err == nil {
		t.Fatal("an unknown flag should refuse")
	}
	f, err := parseRerankFlags([]string{"--report", "intw7rravd2v"})
	if err != nil || f.report != "intw7rravd2v" || f.apply {
		t.Fatalf("flags = %+v, %v; want a dry run", f, err)
	}
	f, err = parseRerankFlags([]string{"--apply", "--report", "intw7rravd2v"})
	if err != nil || !f.apply {
		t.Fatalf("flags = %+v, %v; want apply", f, err)
	}
}

// Re-rating a kill writes its coach profiles, which read the build data and the coach rule
// files; without them the kill's rating rolls back. An applied run refuses up front, naming
// the directory, rather than leave kills on their old rating (intw7rravd2v fights 3 and 20,
// 2026-12-10, run from a laptop with no /coach).
func TestRerankApplyNeedsTheCoachAndBuildData(t *testing.T) {
	dir := t.TempDir()
	good := config.Config{TreeDataDir: dir, Coach: config.CoachConfig{DataDir: dir}}
	if err := rerankPreflight(good, true); err != nil {
		t.Fatalf("readable dirs refused: %v", err)
	}
	noCoach := config.Config{TreeDataDir: dir, Coach: config.CoachConfig{DataDir: dir + "/missing"}}
	if err := rerankPreflight(noCoach, true); err == nil || !strings.Contains(err.Error(), "COACH_DATA_DIR") {
		t.Fatalf("a missing coach dir: %v, want a COACH_DATA_DIR refusal", err)
	}
	noBuilds := config.Config{TreeDataDir: dir + "/missing", Coach: config.CoachConfig{DataDir: dir}}
	if err := rerankPreflight(noBuilds, true); err == nil || !strings.Contains(err.Error(), "TREE_DATA_DIR") {
		t.Fatalf("a missing builds dir: %v, want a TREE_DATA_DIR refusal", err)
	}
	if err := rerankPreflight(noCoach, false); err != nil {
		t.Fatalf("a dry run writes no rating, so it needs no coach data: %v", err)
	}
}

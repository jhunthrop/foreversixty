package main

import (
	"strings"
	"testing"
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

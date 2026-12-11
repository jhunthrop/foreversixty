package main

import (
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/wclimport"
)

func TestParseWCLImportFlags(t *testing.T) {
	f, err := parseWCLImportFlags(nil)
	if err != nil || f.opts.MaxReports != 25 || f.opts.Pages != 1 || f.budget != 2500 {
		t.Fatalf("defaults = %+v, %v", f, err)
	}
	f, err = parseWCLImportFlags([]string{"--max-reports", "5", "--pages", "3", "--budget", "100"})
	if err != nil || f.opts.MaxReports != 5 || f.opts.Pages != 3 || f.budget != 100 {
		t.Fatalf("flags = %+v, %v", f, err)
	}
	for _, bad := range [][]string{{"--pages"}, {"--pages", "0"}, {"--pages", "x"}, {"--apply"}} {
		if _, err := parseWCLImportFlags(bad); err == nil {
			t.Errorf("%v parsed", bad)
		}
	}
}

func TestWCLImportIsAJob(t *testing.T) {
	for _, j := range extraJobs {
		if j.name == wclimport.JobCommand {
			return
		}
	}
	t.Fatal("extraJobs lacks the wcl-import row")
}

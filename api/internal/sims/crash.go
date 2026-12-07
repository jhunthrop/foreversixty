package sims

import (
	"encoding/json"
	"net/http"
	"regexp"
	"strings"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/httpx"
	"github.com/jhunthrop/foreversixty/sim/specs"
)

// CrashPath is where the page reports a browser sim the engine panicked on
// (POST): the panic text never leaves the visitor's tab otherwise, so a crash
// on a character nobody can name stays unreproducible.
const CrashPath = "/v1/sims/crashes"

const (
	// crashReportsPerHour bounds one address. A page reports a given crash
	// once, so an honest visitor never comes near it.
	crashReportsPerHour = 20
	// maxCrashLines and maxCrashLineBytes bound the stack: the panic and the
	// frames that name it are the first few dozen lines of a goroutine dump.
	maxCrashLines     = 40
	maxCrashLineBytes = 400
	// maxCrashBodyBytes is the whole body: forty capped lines and four short
	// fields, with room for the JSON around them.
	maxCrashBodyBytes = 24 << 10
)

var (
	clientBuild   = regexp.MustCompile(`^\d+\.\d+\.\d+\.\d+$`)
	engineSHA     = regexp.MustCompile(`^[0-9a-f]{7,40}$`)
	crashPresets  = map[string]bool{"": true, "raid": true, "bare": true}
	crashBadInput = "the body must be a crash report of at most 24 KB"
)

// CrashReport is the body of POST /v1/sims/crashes. It names what ran and
// how it failed, and nothing about who ran it: no character, gear or account.
type CrashReport struct {
	Spec          string   `json:"spec"`
	Preset        string   `json:"preset"`
	Build         string   `json:"build"`
	EngineVersion string   `json:"engine_version"`
	Stack         []string `json:"stack"`
}

// Validate names every field that is wrong; nil means the report is loggable.
func (c CrashReport) Validate() map[string]string {
	fields := map[string]string{}
	if _, ok := specs.ByKey[c.Spec]; !ok {
		fields["spec"] = "a spec key such as warrior-fury"
	}
	if !crashPresets[c.Preset] {
		fields["preset"] = "raid, bare or empty"
	}
	if !clientBuild.MatchString(c.Build) {
		fields["build"] = "a client build such as 1.60.1.71037"
	}
	if !engineSHA.MatchString(c.EngineVersion) {
		fields["engine_version"] = "the engine's short commit sha"
	}
	if msg := stackProblem(c.Stack); msg != "" {
		fields["stack"] = msg
	}
	if len(fields) == 0 {
		return nil
	}
	return fields
}

func stackProblem(stack []string) string {
	if len(stack) == 0 || len(stack) > maxCrashLines {
		return "1 to 40 lines"
	}
	for _, line := range stack {
		if len(line) > maxCrashLineBytes {
			return "each line at most 400 bytes"
		}
	}
	return ""
}

func mountCrashes(mux *http.ServeMux, s *Service, trustedProxyHops int) {
	limited := httpx.RateLimitPer(crashReportsPerHour, time.Hour, trustedProxyHops)
	mux.Handle("POST "+CrashPath, limited(http.HandlerFunc(s.crash)))
}

func (s *Service) crash(w http.ResponseWriter, r *http.Request) {
	var report CrashReport
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxCrashBodyBytes)).Decode(&report); err != nil {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", crashBadInput, nil)
		return
	}
	if fields := report.Validate(); fields != nil {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "that crash report is malformed", fields)
		return
	}
	s.logger().Warn("sims", "id", httpx.RequestIDFrom(r.Context()), "op", "browser_crash",
		"spec", report.Spec, "preset", report.Preset, "build", report.Build,
		"engine", report.EngineVersion, "stack", strings.Join(report.Stack, "\n"))
	httpx.WriteOK(w, r, http.StatusAccepted, map[string]bool{"logged": true})
}

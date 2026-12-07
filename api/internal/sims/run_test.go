package sims

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"reflect"
	"strconv"
	"strings"
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/auth"
	simapi "github.com/jhunthrop/foreversixty/sim/api"
)

// runBody is a well-formed POST /v1/sims/run body: the same envelope
// the browser lane runs, at the precision setting.
func runBody(t *testing.T) string {
	t.Helper()
	b, err := json.Marshal(simapi.SimRequest{
		EngineVersion: "an old one the page was holding", Spec: "warrior-fury",
		Iterations: preciseIterations,
		Source:     simapi.CharacterSource{Kind: simapi.SourceAddon, Ref: "us/normal/baelgrim"},
		Character:  aCharacter("warrior", "orc"),
	})
	if err != nil {
		t.Fatal(err)
	}
	return string(b)
}

// bulkBody is a well-formed Top Gear submit: the same envelope with a
// bulk block on it. Iterations is the precision's final-stage count,
// which is what Validate expects of a bulk request (contract A3).
func bulkBody(t *testing.T) string {
	t.Helper()
	b, err := json.Marshal(simapi.SimRequest{
		EngineVersion: "an old one the page was holding", Spec: "warrior-fury",
		Iterations: defaultIterations,
		Source:     simapi.CharacterSource{Kind: simapi.SourceAddon, Ref: "us/normal/baelgrim"},
		Character:  aCharacter("warrior", "orc"),
		Bulk: &simapi.BulkSpec{
			Mode: simapi.KindGear, Precision: simapi.PrecisionNormal,
			// A client-chosen cap the server must overwrite.
			Cap: 1_000_000,
			Candidates: []simapi.Candidate{
				{Slot: "main_hand", ItemID: 19019, Origin: "bag"},
			},
		},
	})
	if err != nil {
		t.Fatal(err)
	}
	return string(b)
}

// refusal reads a failing envelope's code and fields together.
func refusal(t *testing.T, res *http.Response) (string, map[string]string) {
	t.Helper()
	defer res.Body.Close()
	var env struct {
		Error struct {
			Code   string            `json:"code"`
			Fields map[string]string `json:"fields"`
		} `json:"error"`
	}
	if err := json.NewDecoder(res.Body).Decode(&env); err != nil {
		t.Fatal(err)
	}
	return env.Error.Code, env.Error.Fields
}

// assertCapExceededBody checks the one shape both cap-breach paths must
// produce: 400 cap_exceeded with cap and combinations as decimal
// strings (contract 10.6). Both TestABulkRunPastTheLanesCap tests below
// call this with the same numbers, so the two paths cannot drift from
// each other without one of them failing.
func assertCapExceededBody(t *testing.T, res *http.Response, cap, combinations int) {
	t.Helper()
	if res.StatusCode != http.StatusBadRequest {
		t.Fatalf("status %d, want 400", res.StatusCode)
	}
	code, fields := refusal(t, res)
	if code != "cap_exceeded" {
		t.Fatalf("code %q, want cap_exceeded", code)
	}
	if fields["combinations"] != strconv.Itoa(combinations) || fields["cap"] != strconv.Itoa(cap) {
		t.Fatalf("fields %+v, want cap=%d combinations=%d", fields, cap, combinations)
	}
}

// TestABulkRunPastTheLanesCapIsRefusedWithBothNumbers pins the
// reachable shape: both runner.Native and runner.Fixture (with
// CapBreach set) fail Plan's call itself with a typed
// api.ErrCapExceeded rather than answering a successful over-cap
// summary - the binary refuses the request outright, the same way
// bulk.Count does. checkSize must recover that typed error with
// errors.As and answer the same cap_exceeded body a successful
// over-cap summary would.
func TestABulkRunPastTheLanesCapIsRefusedWithBothNumbers(t *testing.T) {
	h := newHarness(t)
	h.planner.err = simapi.ErrCapExceeded{Cap: simapi.Caps[simapi.LaneServer], Combinations: 31200}

	res := h.json(http.MethodPost, "/v1/sims/run", bulkBody(t))
	assertCapExceededBody(t, res, simapi.Caps[simapi.LaneServer], 31200)
	if ran := h.jobs.Ran(); len(ran) != 0 {
		t.Fatalf("a refused run was dispatched anyway: %v", ran)
	}
}

// TestABulkRunPastTheLanesCapViaAnOverCapSummaryIsAlsoRefused covers
// the other shape a Planner can answer with: a plain, successful
// PlanSummary whose Combinations already exceeds its Cap (what a
// Fixture driven by PlanCombinations alone, with no CapBreach,
// returns). checkSize must answer the identical body either way.
func TestABulkRunPastTheLanesCapViaAnOverCapSummaryIsAlsoRefused(t *testing.T) {
	h := newHarness(t)
	h.planner.summary = simapi.PlanSummary{
		Kind: simapi.KindGear, Combinations: 31200,
		Cap: simapi.Caps[simapi.LaneServer], IterationsTotal: 100,
	}

	res := h.json(http.MethodPost, "/v1/sims/run", bulkBody(t))
	assertCapExceededBody(t, res, simapi.Caps[simapi.LaneServer], 31200)
	if ran := h.jobs.Ran(); len(ran) != 0 {
		t.Fatalf("a refused run was dispatched anyway: %v", ran)
	}
}

// TestAPlannerFailureThatIsNotACapBreachFailsTheSubmit is the third
// case checkSize must tell apart from a cap breach: a genuine failure
// to size the request (the binary crashed, timed out, or refused for
// a reason other than the cap) must still fail the submit with a
// generic 500 - it must never fall through and queue a run nobody
// sized.
func TestAPlannerFailureThatIsNotACapBreachFailsTheSubmit(t *testing.T) {
	h := newHarness(t)
	h.planner.err = errAnyway

	res := h.json(http.MethodPost, "/v1/sims/run", bulkBody(t))
	if res.StatusCode != http.StatusInternalServerError {
		t.Fatalf("status %d, want 500", res.StatusCode)
	}
	if code := h.errorCode(res); code != "internal" {
		t.Fatalf("code %q, want internal", code)
	}
	if ran := h.jobs.Ran(); len(ran) != 0 {
		t.Fatalf("an unsized run was dispatched anyway: %v", ran)
	}
}

func TestTheServerSetsTheCapItself(t *testing.T) {
	h := newHarness(t)
	if res := h.json(http.MethodPost, "/v1/sims/run", bulkBody(t)); res.StatusCode != http.StatusAccepted {
		t.Fatalf("status %d, want 202", res.StatusCode)
	}
	if len(h.planner.asked) != 1 {
		t.Fatalf("%d plans", len(h.planner.asked))
	}
	if got := h.planner.asked[0].Bulk.Cap; got != simapi.Caps[simapi.LaneServer] {
		t.Errorf("cap %d, want the server lane's %d; a client may not raise its own bound",
			got, simapi.Caps[simapi.LaneServer])
	}
}

func TestAPlainRunIsNeverPlanned(t *testing.T) {
	h := newHarness(t)
	if res := h.json(http.MethodPost, "/v1/sims/run", runBody(t)); res.StatusCode != http.StatusAccepted {
		t.Fatalf("status %d, want 202", res.StatusCode)
	}
	if len(h.planner.asked) != 0 {
		t.Errorf("a plain run has nothing to expand, but the planner was asked: %+v", h.planner.asked)
	}
}

// TestSimsDailyCap: the run past the cap is a 429 sims_daily_cap; another account still runs.
func TestSimsDailyCap(t *testing.T) {
	h := newHarness(t)
	h.service.DailyCap = 2
	for i := range 2 {
		if res := h.json(http.MethodPost, "/v1/sims/run", runBody(t)); res.StatusCode != http.StatusAccepted {
			t.Fatalf("run %d: status %d, want 202", i+1, res.StatusCode)
		}
	}
	res := h.json(http.MethodPost, "/v1/sims/run", runBody(t))
	if res.StatusCode != http.StatusTooManyRequests {
		t.Fatalf("third run: status %d, want 429", res.StatusCode)
	}
	if code := h.errorCode(res); code != CodeDailyCap {
		t.Fatalf("code %q, want %s", code, CodeDailyCap)
	}
	if ran := h.jobs.Ran(); len(ran) != 2 {
		t.Fatalf("jobs started = %v, want 2", ran)
	}
	h.actor.UserID = h.otherUser()
	if res := h.json(http.MethodPost, "/v1/sims/run", runBody(t)); res.StatusCode != http.StatusAccepted {
		t.Fatalf("another account: status %d, want 202", res.StatusCode)
	}
}

func TestAPremiumRunIsQueuedDispatchedAndPollable(t *testing.T) {
	h := newHarness(t)
	res := h.json(http.MethodPost, "/v1/sims/run", runBody(t))
	if res.StatusCode != http.StatusAccepted {
		t.Fatalf("status %d, want 202", res.StatusCode)
	}
	var out struct {
		SimID string `json:"sim_id"`
	}
	h.data(res, &out)
	if len(out.SimID) != 12 {
		t.Fatalf("sim id %q", out.SimID)
	}

	ran := h.jobs.Ran()
	if len(ran) != 1 || ran[0][0] != SimRunJobCommand || ran[0][1] != out.SimID {
		t.Fatalf("dispatched %v, want [%s %s]", ran, SimRunJobCommand, out.SimID)
	}

	var p Progress
	h.data(h.do(http.MethodGet, "/v1/sims/"+out.SimID+"/progress", "", nil), &p)
	if p.State != StateQueued {
		t.Fatalf("state %q, want %q", p.State, StateQueued)
	}

	stored, _, err := h.store.Get(t.Context(), out.SimID)
	if err != nil {
		t.Fatal(err)
	}
	// The deployment's own pin wins over whatever the page sent.
	if stored.Request.EngineVersion != testEngine {
		t.Fatalf("engine version %q, want the deployment's pin", stored.Request.EngineVersion)
	}
	// The encounter the page left empty gets the design's fight length and
	// target count; variation and the execute ratio stay as sent, since zero
	// is a real choice for both ("no variation", "execute phase off").
	// EncounterSpec carries TargetsOverTime ([]TargetCount), so it is not
	// comparable with ==; DeepEqual is the correct successor.
	want := simapi.DefaultEncounter()
	want.Variation, want.ExecuteRatio = 0, 0
	if !reflect.DeepEqual(stored.Request.Encounter, want) {
		t.Fatalf("encounter defaults were not applied: %+v", stored.Request.Encounter)
	}
	// And the whole character is in the row, which is what the job
	// reads back: there is no second copy in the bucket.
	if stored.Request.Character.Race != "orc" || len(stored.Request.Character.Gear) == 0 {
		t.Fatalf("the queued row lost the character: %+v", stored.Request.Character)
	}
}

func TestARunTheEnvelopeRejectsIsRefused(t *testing.T) {
	h := newHarness(t)
	b, err := json.Marshal(simapi.SimRequest{
		Spec: "warrior-fury", Iterations: defaultIterations,
		Source: simapi.CharacterSource{Kind: simapi.SourceManual},
		// No character at all: no class, no race, no level.
	})
	if err != nil {
		t.Fatal(err)
	}
	res := h.json(http.MethodPost, "/v1/sims/run", string(b))
	if res.StatusCode != http.StatusBadRequest {
		t.Fatalf("status %d, want 400", res.StatusCode)
	}
}

func TestARunNobodyCanStartIsRecordedAsFailed(t *testing.T) {
	h := newHarness(t)
	h.jobs.Err = errAnyway
	res := h.json(http.MethodPost, "/v1/sims/run", runBody(t))
	if res.StatusCode != http.StatusBadGateway {
		t.Fatalf("status %d, want 502", res.StatusCode)
	}
	// The row exists and says it failed, so the page stops polling.
	var n int
	if err := h.store.Pool.QueryRow(t.Context(),
		`select count(*) from sims where state = $1`, StateError).Scan(&n); err != nil {
		t.Fatal(err)
	}
	if n != 1 {
		t.Fatalf("%d failed rows, want 1", n)
	}
}

// cancelingJobs fails a dispatch the way a client disconnect does:
// the same event that makes Jobs.Run fail also cancels the request
// context, so the compensating write right after it cannot rely on
// that context still being alive.
type cancelingJobs struct{ cancel context.CancelFunc }

func (j cancelingJobs) Run(ctx context.Context, args ...string) error {
	j.cancel()
	return errAnyway
}

func TestARunNobodyCanStartIsRecordedAsFailedEvenWhenTheRequestContextIsDone(t *testing.T) {
	h := newHarness(t)

	ctx, cancel := context.WithCancel(auth.WithActor(context.Background(), h.actor))
	h.service.Jobs = cancelingJobs{cancel: cancel}

	r := httptest.NewRequest(http.MethodPost, "/v1/sims/run", strings.NewReader(runBody(t))).WithContext(ctx)
	r.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()

	h.service.run(w, r)

	if w.Code != http.StatusBadGateway {
		t.Fatalf("status %d, want 502", w.Code)
	}
	var n int
	if err := h.store.Pool.QueryRow(t.Context(),
		`select count(*) from sims where state = $1`, StateError).Scan(&n); err != nil {
		t.Fatal(err)
	}
	if n != 1 {
		t.Fatalf("%d failed rows, want 1: the compensating write must not ride the now-cancelled request context", n)
	}
}

func TestABulkRunPastTheBudgetIsRefusedWithItsEstimate(t *testing.T) {
	h := newHarness(t)
	// Exactly four thousand seconds of engine time, whatever the
	// benchmark's current figure is.
	h.planner.summary = simapi.PlanSummary{
		Kind: simapi.KindGear, Combinations: 4000,
		Cap: simapi.Caps[simapi.LaneServer], IterationsTotal: nativeRate * 4000,
	}

	res := h.json(http.MethodPost, "/v1/sims/run", bulkBody(t))
	if res.StatusCode != http.StatusBadRequest {
		t.Fatalf("status %d, want 400", res.StatusCode)
	}
	code, fields := refusal(t, res)
	if code != "too_large" {
		t.Fatalf("code %q, want too_large", code)
	}
	if fields["estimate_sec"] != "4000" ||
		fields["budget_sec"] != strconv.Itoa(int(BulkBudget.Seconds())) {
		t.Fatalf("fields %+v", fields)
	}
	if ran := h.jobs.Ran(); len(ran) != 0 {
		t.Fatalf("a refused run was dispatched anyway: %v", ran)
	}
}

// weightsBody is a well-formed weights submit for POST /v1/sims/run,
// mirroring runBody and bulkBody above.
func weightsBody(t *testing.T, iterations int, stats []string, reference string) string {
	t.Helper()
	b, err := json.Marshal(simapi.SimRequest{
		EngineVersion: testEngine, Spec: "warrior-fury", Iterations: iterations,
		Source:    simapi.CharacterSource{Kind: simapi.SourceAddon, Ref: "us/normal/baelgrim"},
		Character: aCharacter("warrior", "orc"),
		Weights:   &simapi.WeightsSpec{Stats: stats, Reference: reference},
	})
	if err != nil {
		t.Fatal(err)
	}
	return string(b)
}

// TestALegalWeightsRunIsQueuedAfterASizeCheck closes the gap
// TestAWeightsRunPastTheBudgetIsRefusedWithItsEstimate below exists to
// catch: runner.Native.Plan and runner.Fixture.Plan both refuse
// req.Bulk == nil with ErrBadInput (sim/runner/native.go,
// sim/runner/fixture.go), and a weights request carries req.Weights
// instead of req.Bulk, so checkSize's req.Bulk != nil guard still
// skips the planner call for one. checkWeightsSize sizes it instead,
// from simapi.WeightsIterations rather than the Planner, and a legal
// weights request comfortably fits the budget
// (TestTheMaxWeightsRequestFitsTheBudget in simdep_test.go), so it is
// still queued exactly as before.
func TestALegalWeightsRunIsQueuedAfterASizeCheck(t *testing.T) {
	h := newHarness(t)
	body := weightsBody(t, defaultIterations, []string{"strength", "crit"}, "crit")
	if res := h.json(http.MethodPost, "/v1/sims/run", body); res.StatusCode != http.StatusAccepted {
		t.Fatalf("status %d, want 202", res.StatusCode)
	}
	// Not planned: a weights request has no Bulk block, so checkSize's
	// req.Bulk != nil guard skips the planner call entirely; sizing it
	// is checkWeightsSize's job, not the Planner's.
	if len(h.planner.asked) != 0 {
		t.Fatalf("a weights request has nothing for the planner to size, but it was asked: %d plans",
			len(h.planner.asked))
	}
	if ran := h.jobs.Ran(); len(ran) != 1 {
		t.Fatalf("%d jobs dispatched, want 1: an accepted weights run must still be queued", len(ran))
	}
}

// TestAWeightsRunPastTheBudgetIsRefusedWithItsEstimate pins the fix:
// a weights request now goes through the same too_large estimate a
// bulk request does, sized from simapi.WeightsIterations rather than
// the Planner. checkWeightsSize is exercised directly rather than
// through h.json: WeightsSpec.validate legitimately bounds Stats to
// the pinned vocabulary (at most 41 ids, see
// sim/api.KnownStats), and TestTheMaxWeightsRequestFitsTheBudget
// proves the largest request that vocabulary and MaxIterations can
// legally produce still fits the budget - so the only way to reach
// this refusal at all is a Stats slice checkWeightsSize's own
// arithmetic does not care is malformed, since it reads len(Stats)
// directly and does not revalidate it.
func TestAWeightsRunPastTheBudgetIsRefusedWithItsEstimate(t *testing.T) {
	h := newHarness(t)
	req := simapi.SimRequest{
		EngineVersion: testEngine, Spec: "warrior-fury", Iterations: preciseIterations,
		Source:    simapi.CharacterSource{Kind: simapi.SourceAddon, Ref: "us/normal/baelgrim"},
		Character: aCharacter("warrior", "orc"),
		Weights:   &simapi.WeightsSpec{Stats: make([]string, 1000), Reference: "crit"},
	}
	wantEst := estimateSec(simapi.WeightsIterations(req))
	budget := int(BulkBudget.Seconds())
	if wantEst <= budget {
		t.Fatalf("the fixture does not exceed the budget: %ds vs %ds", wantEst, budget)
	}

	r := httptest.NewRequest(http.MethodPost, "/v1/sims/run", nil)
	w := httptest.NewRecorder()
	if refused := h.service.checkWeightsSize(w, r, req); !refused {
		t.Fatal("an oversized weights request was not refused")
	}
	if w.Code != http.StatusBadRequest {
		t.Fatalf("status %d, want 400", w.Code)
	}
	code, fields := refusal(t, w.Result())
	if code != "too_large" {
		t.Fatalf("code %q, want too_large", code)
	}
	if fields["estimate_sec"] != strconv.Itoa(wantEst) || fields["budget_sec"] != strconv.Itoa(budget) {
		t.Fatalf("fields %+v, want estimate_sec=%d budget_sec=%d", fields, wantEst, budget)
	}
}

func TestTheRunRouteNeedsASession(t *testing.T) {
	h := newHarness(t)
	h.anonymous()
	if res := h.json(http.MethodPost, "/v1/sims/run", runBody(t)); res.StatusCode != http.StatusUnauthorized {
		t.Fatalf("status %d, want 401", res.StatusCode)
	}
}

// TestARunRouteBudgetIsPerAccountNotPerRequest pins the night-api-security
// fix: POST /v1/sims/run dispatches a real Cloud Run job per call, so an
// account is capped at simsRunPerMinute of them a minute on top of the
// router's shared per-IP budget - a spent budget answers 429 instead of
// queuing (and dispatching) another job.
func TestARunRouteBudgetIsPerAccountNotPerRequest(t *testing.T) {
	h := newHarness(t)
	for i := 0; i < simsRunPerMinute; i++ {
		res := h.json(http.MethodPost, "/v1/sims/run", runBody(t))
		if res.StatusCode != http.StatusAccepted {
			t.Fatalf("request %d: status %d, want 202", i+1, res.StatusCode)
		}
	}
	res := h.json(http.MethodPost, "/v1/sims/run", runBody(t))
	if res.StatusCode != http.StatusTooManyRequests {
		t.Fatalf("request %d: status %d, want 429", simsRunPerMinute+1, res.StatusCode)
	}
	if code := h.errorCode(res); code != "rate_limited" {
		t.Fatalf("code %q, want rate_limited", code)
	}
	if ran := len(h.jobs.Ran()); ran != simsRunPerMinute {
		t.Fatalf("%d jobs dispatched, want %d: the request over budget must not reach the job runner",
			ran, simsRunPerMinute)
	}

	// A different account has its own, untouched budget.
	accounts := &auth.Store{Pool: h.store.Pool}
	other, err := accounts.UpsertEmailUser(context.Background(), "other-simmer@example.com")
	if err != nil {
		t.Fatal(err)
	}
	h.actor = auth.Actor{UserID: other.ID, Role: "user", Method: "session"}
	if res := h.json(http.MethodPost, "/v1/sims/run", runBody(t)); res.StatusCode != http.StatusAccepted {
		t.Fatalf("other account: status %d, want 202", res.StatusCode)
	}
}

// TestARerunSpendsTheSameAccountBudgetAsARun pins that rerun dispatches a
// real job too, so it shares the per-account cap with run: a spent budget
// answers 429 and dispatches nothing.
func TestARerunSpendsTheSameAccountBudgetAsARun(t *testing.T) {
	h := newHarness(t)
	failedServerRun(h, "rerunbudget1")
	for i := 0; i < simsRunPerMinute; i++ {
		res := h.do(http.MethodPost, "/v1/sims/rerunbudget1/rerun", "", nil)
		if res.StatusCode != http.StatusAccepted {
			t.Fatalf("rerun %d: status %d, want 202", i+1, res.StatusCode)
		}
	}
	res := h.do(http.MethodPost, "/v1/sims/rerunbudget1/rerun", "", nil)
	if res.StatusCode != http.StatusTooManyRequests {
		t.Fatalf("rerun %d: status %d, want 429", simsRunPerMinute+1, res.StatusCode)
	}
	if code := h.errorCode(res); code != "rate_limited" {
		t.Fatalf("code %q, want rate_limited", code)
	}
	if ran := len(h.jobs.Ran()); ran != simsRunPerMinute {
		t.Fatalf("%d jobs dispatched, want %d", ran, simsRunPerMinute)
	}
}

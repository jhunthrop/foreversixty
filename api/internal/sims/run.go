package sims

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/auth"

	"github.com/jhunthrop/foreversixty/api/internal/httpx"
	simapi "github.com/jhunthrop/foreversixty/sim/api"
)

// CodeDailyCap is the refusal an account over its server sims for the UTC day gets (429).
const CodeDailyCap = "sims_daily_cap"

// failCompensationTimeout bounds the compensating write below: it
// deliberately runs on a context the request's own cancellation
// cannot touch, so it needs its own bound instead.
const failCompensationTimeout = 5 * time.Second

// run dispatches one server-lane sim. The row is written
// before the job is started, so the job has the request to read and
// the page has something to poll.
func (s *Service) run(w http.ResponseWriter, r *http.Request) {
	actor := auth.ActorFrom(r.Context())
	if !s.underDailyCap(w, r, actor) {
		return
	}
	var req simapi.SimRequest
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxRequestBytes)).Decode(&req); err != nil {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid",
			"the body must be a sim request of at most 256 KB", nil)
		return
	}
	s.startRun(w, r, actor, req)
}

// rerun starts a failed run's stored request again as a new run, through
// the same checks and writes run applies; the failed row is left as it is.
func (s *Service) rerun(w http.ResponseWriter, r *http.Request) {
	actor := auth.ActorFrom(r.Context())
	if !s.underDailyCap(w, r, actor) {
		return
	}
	req, err := s.Store.FailedRequest(r.Context(), r.PathValue("id"), actor.UserID)
	switch {
	case errors.Is(err, ErrNotFound):
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such failed run", nil)
	case err != nil:
		s.fail(w, r, "rerun", err, "could not read that run just now")
	default:
		s.startRun(w, r, actor, req)
	}
}

// underDailyCap reports whether the actor may start another server run today (UTC), and
// has already written the refusal (429 sims_daily_cap) when not.
func (s *Service) underDailyCap(w http.ResponseWriter, r *http.Request, actor auth.Actor) bool {
	ok, err := s.withinDailyCap(r.Context(), actor.UserID)
	if err != nil {
		s.fail(w, r, "daily_cap", err, "could not check your account just now")
		return false
	}
	if !ok {
		httpx.WriteError(w, r, http.StatusTooManyRequests, CodeDailyCap,
			"you have run the most server sims allowed today; more open at midnight UTC", nil)
	}
	return ok
}

// now is the cap's clock: Now, else time.Now.
func (s *Service) now() time.Time {
	if s.Now != nil {
		return s.Now()
	}
	return time.Now()
}

// withinDailyCap reports whether userID has started fewer than DailyCap server runs this
// UTC day.
func (s *Service) withinDailyCap(ctx context.Context, userID int64) (bool, error) {
	n, err := s.Store.ServerRunsToday(ctx, userID, s.now())
	if err != nil {
		return false, err
	}
	return n < s.DailyCap, nil
}

// startRun checks a decoded request against the server lane, queues it
// and starts its job. Both run and rerun end here, so a re-run can never
// be admitted on weaker terms than a first run.
func (s *Service) startRun(w http.ResponseWriter, r *http.Request, actor auth.Actor, req simapi.SimRequest) {
	if !s.admit(w, r, &req) {
		return
	}
	id := auth.Base32ID(auth.ReportIDChars)
	if err := s.Store.Queue(r.Context(), id, actor.UserID, req); err != nil {
		s.fail(w, r, "queue", err, "could not start that run just now")
		return
	}
	if !s.dispatch(w, r, id) {
		return
	}
	httpx.WriteOK(w, r, http.StatusAccepted, map[string]string{"sim_id": id})
}

// admit applies the deployment's pin, the encounter defaults and the
// lane's cap to req, then validates and sizes it. It reports whether the
// request may run, and has already written the refusal when not.
func (s *Service) admit(w http.ResponseWriter, r *http.Request, req *simapi.SimRequest) bool {
	// The deployment's own pin wins: a page holding a stale bundle
	// must not pick which engine our servers run.
	req.EngineVersion = s.EngineVersion
	req.Encounter = withEncounterDefaults(req.Encounter)
	if req.Bulk != nil {
		// The lane's cap is the server's to set. A request echoes the
		// cap that bounded it (contract 1.3) so a saved request says
		// what it ran under; it is not a control the client holds.
		req.Bulk.Cap = simapi.Caps[simapi.LaneServer]
	}
	// ValidateLane, not Validate: the envelope's plain Validate checks
	// the largest lane's cap, and this is the server lane (contract A1).
	if err := req.ValidateLane(simapi.LaneServer); err != nil {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", err.Error(), nil)
		return false
	}
	if err := talentsLegal(s.Talents, *req); err != nil {
		httpx.WriteError(w, r, http.StatusBadRequest, "illegal_talents", err.Error(), nil)
		return false
	}
	// Bulk only, not req.Kind() != KindRun: runner.Planner's own
	// contract refuses a request with no Bulk block (ErrBadInput), and
	// a weights request carries req.Weights instead - sending one
	// through the planner would turn every stat-weights submit into a
	// 500 rather than skip a check it has no combinations to answer.
	if req.Bulk != nil && s.checkSize(w, r, *req) {
		return false
	}
	// A weights request has no combinations for the Planner to size,
	// but it is not unbounded either: simapi.WeightsIterations costs
	// it directly from the engine's own stat-weights arithmetic, and
	// checkWeightsSize runs it through the same too_large estimate
	// checkSize does for bulk.
	return req.Weights == nil || !s.checkWeightsSize(w, r, *req)
}

// dispatch starts the run's job. When it cannot, the row says it failed
// rather than sitting on "queued" forever, and the 502 is already written.
func (s *Service) dispatch(w http.ResponseWriter, r *http.Request, id string) bool {
	err := s.Jobs.Run(r.Context(), SimRunJobCommand, id)
	if err == nil {
		return true
	}
	// The row exists and carries the request, so the run can be
	// retried. The client disconnecting is one of the reasons Jobs.Run
	// can fail in the first place, so the compensating write must not
	// ride the request's own (already-cancelled) context -
	// context.WithoutCancel keeps the request's values (request id,
	// actor) without its cancellation; its own short timeout stands in
	// for the one the request context would otherwise have provided.
	s.logger().Error("sims", "id", httpx.RequestIDFrom(r.Context()), "op", "job",
		"sim", id, "err", err)
	failCtx, cancel := context.WithTimeout(context.WithoutCancel(r.Context()), failCompensationTimeout)
	defer cancel()
	if err := s.Store.Fail(failCtx, id, "the job could not be started"); err != nil {
		s.fail(w, r, "job", err, "could not start that run just now")
		return false
	}
	httpx.WriteError(w, r, http.StatusBadGateway, "upstream",
		"the run was recorded but could not be started", nil)
	return false
}

// planTimeout bounds the plan-only subprocess. Expansion loads the item
// database and walks the candidates; it runs no iterations, so this
// bounds something pathological rather than budgeting the work.
//
// api/README.md deploys the service with --timeout 30, and this check
// starts only after the daily cap lookup, the body decode and validation
// have each had their share of that budget - so a bound of thirty
// seconds is the request timeout, not a bound under it, and a plan
// that ran to its own deadline would be killed by Cloud Run first.
// The member would get the platform's bare 504 instead of the
// cap_exceeded or too_large envelope this check exists to write. Ten
// seconds of margin is what buys us the chance to answer: the refusal
// is ours to word, not the platform's. BulkBudget stops short of the
// job's task timeout for the same reason one level down.
const planTimeout = 20 * time.Second

// checkSize counts what the request would expand to, without running any
// of it, and refuses the two ways it can be too big. It reports whether
// it has already written a response.
//
// A breach reaches here two different ways depending on which Planner
// answered: Native and Fixture (when their CapBreach is set) fail the
// call itself with a typed api.ErrCapExceeded - the binary refused the
// request outright, the same way bulk.Count does - while a Fixture
// driven by PlanCombinations alone answers a plain, successful
// over-cap summary. Both are real shapes a Planner can return, so both
// are checked here rather than trusting one caller to always look the
// same way; writeCapExceeded is the one place that turns either into
// a response, so the two can never drift.
func (s *Service) checkSize(w http.ResponseWriter, r *http.Request, req simapi.SimRequest) bool {
	ctx, cancel := context.WithTimeout(r.Context(), planTimeout)
	defer cancel()
	plan, err := s.Planner.Plan(ctx, req)
	if err != nil {
		var capped simapi.ErrCapExceeded
		if errors.As(err, &capped) {
			s.writeCapExceeded(w, r, capped.Cap, capped.Combinations)
			return true
		}
		s.fail(w, r, "plan", err, "could not size that run just now")
		return true
	}
	if plan.Cap > 0 && plan.Combinations > plan.Cap {
		s.writeCapExceeded(w, r, plan.Cap, plan.Combinations)
		return true
	}
	budget := int(BulkBudget.Seconds())
	if est := estimateSec(plan.IterationsTotal); est > budget {
		// Refused at submit rather than started and killed: a job the
		// platform stops leaves a row that never reaches a terminal
		// state, and the member has waited a quarter of an hour to find
		// out. The estimate is what they trim against.
		s.writeTooLarge(w, r, est, budget)
		return true
	}
	return false
}

// checkWeightsSize is checkSize's counterpart for a weights request. A
// weights request has no combinations - runner.Planner refuses
// req.Bulk == nil outright (ErrBadInput) rather than skip a check it
// has nothing to answer - so there is no cap to breach and nothing to
// plan; simapi.WeightsIterations costs it directly from the request's
// own iterations and stat count, the same arithmetic
// sim/core/statweight.go runs, and that estimate goes through the
// identical too_large check a bulk request's does.
func (s *Service) checkWeightsSize(w http.ResponseWriter, r *http.Request, req simapi.SimRequest) bool {
	budget := int(BulkBudget.Seconds())
	if est := estimateSec(simapi.WeightsIterations(req)); est > budget {
		s.writeTooLarge(w, r, est, budget)
		return true
	}
	return false
}

// writeTooLarge is the one place that turns an engine-time estimate
// and the job budget into the 400 too_large body: checkSize and
// checkWeightsSize both refuse a request this way, and a single
// writer is what keeps their bodies from drifting apart the way
// writeCapExceeded already does for a cap breach.
func (s *Service) writeTooLarge(w http.ResponseWriter, r *http.Request, estSec, budgetSec int) {
	httpx.WriteError(w, r, http.StatusBadRequest, "too_large",
		fmt.Sprintf("that run is about %d seconds of engine time; a run on our servers stops at %d",
			estSec, budgetSec),
		map[string]string{
			"estimate_sec": strconv.Itoa(estSec),
			"budget_sec":   strconv.Itoa(budgetSec),
		})
}

// writeCapExceeded is the one place that turns a lane's cap and a
// request's combination count into the 400 cap_exceeded body: both
// numbers, because the page says how far over it is and by how much
// to trim, and as decimal strings, since httpx.ErrorBody.Fields is
// map[string]string (contract 10.6).
func (s *Service) writeCapExceeded(w http.ResponseWriter, r *http.Request, cap, combinations int) {
	httpx.WriteError(w, r, http.StatusBadRequest, "cap_exceeded",
		fmt.Sprintf("that is %s combinations; a run on our servers is at most %s",
			withThousands(int64(combinations)), withThousands(int64(cap))),
		map[string]string{
			"cap":          strconv.Itoa(cap),
			"combinations": strconv.Itoa(combinations),
		})
}

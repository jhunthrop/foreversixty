package wclimport

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"log/slog"
	"maps"
	"slices"
	"time"

	"github.com/klauspost/compress/zstd"

	"github.com/jhunthrop/foreversixty/api/internal/auth"
	"github.com/jhunthrop/foreversixty/api/internal/r2"
	"github.com/jhunthrop/foreversixty/api/internal/reports"
	"github.com/jhunthrop/foreversixty/logs/engine/store"
)

// JobCommand is the Cloud Run job (and the image's first argument) that runs an import.
const JobCommand = "wcl-import"

// Metrics are the rankings the import walks to find reports: every raid night that put a
// player on either board.
var Metrics = []string{"dps", "hps"}

// Source is the part of the WCL API an import reads. *Client is one.
type Source interface {
	Zones(ctx context.Context) ([]Zone, error)
	Rankings(ctx context.Context, encounter int64, metric string, page int) (Rankings, error)
	Fights(ctx context.Context, code string) (Report, error)
	Events(ctx context.Context, code string, start, end int64) ([]Event, error)
}

// Store is the part of the report store an import writes. *reports.Store is one.
type Store interface {
	ImportedCodes(ctx context.Context, source string) (map[string]bool, error)
	CreateUpload(ctx context.Context, u reports.Upload) error
	FinishUpload(ctx context.Context, id, reportID string) error
	Create(ctx context.Context, r reports.Report) (reports.Report, error)
}

// Deps is everything an import needs. Parse runs the whole-log parse on a report whose
// upload is in place (parse.Report).
type Deps struct {
	WCL     Source
	Store   Store
	Objects store.Putter
	Parse   func(ctx context.Context, reportID string) error
	Log     *slog.Logger
	// NewIDs mints an upload id and a report id; nil uses the ids an upload gets.
	NewIDs func() (uploadID, reportID string)
}

// Options bound one run.
type Options struct {
	// Pages is how many rankings pages of each encounter and metric to walk.
	Pages int
	// MaxReports is how many new reports one run imports at most.
	MaxReports int
}

// Result is what one run did.
type Result struct {
	Found, AlreadyImported, Imported, Failed int
	// Fights counts the boss pulls imported, by raid.
	Fights map[string]int
	// Reports is the report ids created, in order.
	Reports []string
}

// Run walks the current tier's rankings, and imports every report not imported before, up
// to opt.MaxReports. A report that fails is logged and skipped; the run stops early, with
// what it imported so far, when the WCL request budget runs out.
func Run(ctx context.Context, d Deps, opt Options) (Result, error) {
	res := Result{Fights: map[string]int{}}
	raids, err := encounterRaids(ctx, d.WCL)
	if err != nil {
		return res, err
	}
	codes, err := rankedCodes(ctx, d.WCL, raids, opt.Pages)
	if err != nil && !errors.Is(err, ErrBudget) {
		return res, err
	}
	res.Found = len(codes)
	done, err := d.Store.ImportedCodes(ctx, reports.SourceWCL)
	if err != nil {
		return res, err
	}
	for _, code := range codes {
		if done[code] {
			res.AlreadyImported++
			continue
		}
		if res.Imported >= opt.MaxReports {
			break
		}
		id, fights, err := importReport(ctx, d, raids, code)
		if errors.Is(err, ErrBudget) {
			d.logger().Info("wclimport", "op", "budget", "imported", res.Imported)
			break
		}
		if err != nil {
			res.Failed++
			d.logger().Error("wclimport", "op", "import", "code", code, "err", err)
			continue
		}
		res.Imported++
		res.Reports = append(res.Reports, id)
		for zone, n := range fights {
			res.Fights[zone] += n
		}
	}
	return res, nil
}

// encounterRaids maps each of the tier's WCL encounter ids to its raid, from /v1/zones, so
// a boss added to a zone is walked without a change here.
func encounterRaids(ctx context.Context, src Source) (map[int64]Raid, error) {
	zones, err := src.Zones(ctx)
	if err != nil {
		return nil, err
	}
	out := map[int64]Raid{}
	for _, raid := range Raids {
		for _, z := range zones {
			if z.ID != raid.WCLZone {
				continue
			}
			for _, e := range z.Encounters {
				out[e.ID] = raid
			}
		}
	}
	if len(out) == 0 {
		return nil, fmt.Errorf("wclimport: /v1/zones lists none of the tier's raids")
	}
	return out, nil
}

// rankedCodes is every report code on the tier's rankings, each once, taken from the raids in
// turn and, within a raid, from its bosses' boards in turn, so a capped run reaches every raid:
// Onyxia's one board would otherwise wait behind Hyjal's thirteen and Barrow's eight.
// A budget that runs out mid-walk returns what was found with ErrBudget.
func rankedCodes(ctx context.Context, src Source, raids map[int64]Raid, pages int) ([]string, error) {
	byRaid := map[string][][]string{}
	var walkErr error
	for _, encounter := range sortedKeys(raids) {
		codes, err := encounterCodes(ctx, src, encounter, pages)
		zone := raids[encounter].Zone
		byRaid[zone] = append(byRaid[zone], codes)
		if err != nil {
			walkErr = err
			break
		}
	}
	var perRaid [][]string
	for _, raid := range Raids {
		perRaid = append(perRaid, roundRobin(byRaid[raid.Zone]))
	}
	return roundRobin(perRaid), walkErr
}

// encounterCodes is the report codes on one boss's boards, in board order.
func encounterCodes(ctx context.Context, src Source, encounter int64, pages int) ([]string, error) {
	var out []string
	for _, metric := range Metrics {
		for page := 1; page <= max(pages, 1); page++ {
			r, err := src.Rankings(ctx, encounter, metric, page)
			if err != nil {
				return out, err
			}
			for _, row := range r.Rankings {
				if row.ReportID != "" {
					out = append(out, row.ReportID)
				}
			}
			if !r.HasMorePages {
				break
			}
		}
	}
	return out, nil
}

// roundRobin takes one code from each list in turn, each code once.
func roundRobin(lists [][]string) []string {
	seen := map[string]bool{}
	var out []string
	for i := 0; ; i++ {
		more := false
		for _, list := range lists {
			if i >= len(list) {
				continue
			}
			more = true
			if code := list[i]; !seen[code] {
				seen[code] = true
				out = append(out, code)
			}
		}
		if !more {
			return out
		}
	}
}

// importReport converts one WCL report's boss pulls to a log, stores it as an upload, makes
// the report and parses it. It returns the report id and the pulls imported by raid.
func importReport(ctx context.Context, d Deps, raids map[int64]Raid, code string) (string, map[string]int, error) {
	began := time.Now()
	rep, err := d.WCL.Fights(ctx, code)
	if err != nil {
		return "", nil, err
	}
	body, fights, err := buildLog(ctx, d.WCL, rep, raids, code)
	if err != nil {
		return "", nil, err
	}
	fetchMS := time.Since(began).Milliseconds()
	if len(fights) == 0 {
		return "", nil, fmt.Errorf("wclimport: %s has no boss pull of the tier", code)
	}
	uploadID, reportID := d.ids()
	key := r2.UploadKey(uploadID)
	if err := d.Objects.Put(ctx, key, body, store.PutOptions{ContentType: "application/zstd"}); err != nil {
		return "", nil, fmt.Errorf("wclimport: store log of %s: %w", code, err)
	}
	if err := d.Store.CreateUpload(ctx, reports.Upload{
		ID: uploadID, ObjectKey: key, R2UploadID: reports.SourceWCL, SizeBytes: int64(len(body)),
		Filename: "wcl-" + code + ".txt",
	}); err != nil {
		return "", nil, err
	}
	if err := d.Store.FinishUpload(ctx, uploadID, reportID); err != nil {
		return "", nil, err
	}
	if _, err := d.Store.Create(ctx, reports.Report{
		ID: reportID, Visibility: reports.Public, Status: reports.StatusProcessing, UploadID: &uploadID,
		Source: reports.SourceWCL, SourceCode: code,
	}); err != nil {
		return "", nil, err
	}
	parsing := time.Now()
	if err := d.Parse(ctx, reportID); err != nil {
		return "", nil, fmt.Errorf("wclimport: parse %s (%s): %w", reportID, code, err)
	}
	d.logger().Info("wclimport", "op", "imported", "code", code, "report", reportID, "fights", fights,
		"bytes", len(body), "fetch_ms", fetchMS, "parse_ms", time.Since(parsing).Milliseconds())
	return reportID, fights, nil
}

// buildLog writes the report's boss pulls of the tier as one zstd-compressed log.
func buildLog(ctx context.Context, src Source, rep Report, raids map[int64]Raid, code string) ([]byte, map[string]int, error) {
	var buf bytes.Buffer
	enc, err := zstd.NewWriter(&buf)
	if err != nil {
		return nil, nil, fmt.Errorf("wclimport: zstd: %w", err)
	}
	conv := NewConverter(enc, rep)
	if err := conv.Header(); err != nil {
		return nil, nil, err
	}
	// An early return cancels the pulls still to fetch.
	ctx, cancel := context.WithCancel(ctx)
	defer cancel()
	pulls := bossPulls(rep, raids)
	fetched, release := fetchAhead(ctx, src, code, pulls, FetchWindow)
	fights := map[string]int{}
	for i, f := range pulls {
		got := <-fetched[i]
		if got.err != nil {
			return nil, nil, got.err
		}
		raid := raids[f.Boss]
		err := conv.Fight(f, raid, got.events)
		release()
		if err != nil {
			return nil, nil, err
		}
		fights[raid.Zone]++
	}
	if err := conv.Flush(); err != nil {
		return nil, nil, err
	}
	if err := enc.Close(); err != nil {
		return nil, nil, fmt.Errorf("wclimport: zstd: %w", err)
	}
	return buf.Bytes(), fights, nil
}

// FetchWindow is how many of a report's pulls are fetched at once. A request is a ~2 s round
// trip for up to ~5 MB of events, and the v1 limit (800 a window of about a minute) is far
// above what a few requests in flight spend; the window also bounds the events held in memory.
const FetchWindow = 6

// bossPulls is the report's boss pulls of the tier, in report order.
func bossPulls(rep Report, raids map[int64]Raid) []Fight {
	var out []Fight
	for _, f := range rep.Fights {
		if _, ok := raids[f.Boss]; ok && f.Boss != 0 && f.EndTime > f.StartTime {
			out = append(out, f)
		}
	}
	return out
}

type fetchedPull struct {
	events []Event
	err    error
}

// fetchAhead fetches the pulls' events at most window at a time, each into its own buffered
// channel, so the caller converts them in order while the next ones load. The caller calls
// release once it is done with a pull, which frees a slot: no more than window pulls' events
// are ever held. Cancelling ctx stops pulls not yet started; their channels carry its error.
func fetchAhead(ctx context.Context, src Source, code string, pulls []Fight, window int) (out []chan fetchedPull, release func()) {
	out = make([]chan fetchedPull, len(pulls))
	for i := range out {
		out[i] = make(chan fetchedPull, 1)
	}
	slots := make(chan struct{}, max(window, 1))
	go func() {
		for i, f := range pulls {
			select {
			case slots <- struct{}{}:
			case <-ctx.Done():
				for _, ch := range out[i:] {
					ch <- fetchedPull{err: ctx.Err()}
				}
				return
			}
			go func() {
				events, err := src.Events(ctx, code, f.StartTime, f.EndTime)
				out[i] <- fetchedPull{events: events, err: err}
			}()
		}
	}()
	return out, func() { <-slots }
}

func (d Deps) ids() (string, string) {
	if d.NewIDs != nil {
		return d.NewIDs()
	}
	return auth.Base32ID(16), auth.NewReportID()
}

func (d Deps) logger() *slog.Logger {
	if d.Log != nil {
		return d.Log
	}
	return slog.Default()
}

func sortedKeys(m map[int64]Raid) []int64 { return slices.Sorted(maps.Keys(m)) }

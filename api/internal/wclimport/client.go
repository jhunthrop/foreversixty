package wclimport

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"net/url"
	"strconv"
	"sync"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/reports"
)

// KeyEnv is the environment variable the WCL v1 key is read from. The key is a request
// parameter only: it is never logged, put in an error, or written anywhere.
const KeyEnv = "WCL_V1_API_KEY"

const (
	// defaultPause spaces requests out; the v1 API allows 800 in its window.
	defaultPause = 250 * time.Millisecond
	// lowRemaining is the x-ratelimit-remaining at which the client waits out the window.
	lowRemaining = 20
	// windowWait is how long a client with no budget left in the window waits.
	windowWait = time.Minute
	// maxAttempts bounds the retries of a rate-limited or failing request.
	maxAttempts = 5
	// maxBody bounds one response: an events page of 10,000 events is about 5 MB.
	maxBody = 64 << 20
)

// ErrBudget is returned once the client has made every request a run may make.
var ErrBudget = errors.New("wclimport: request budget spent")

// Client reads the Forever host's v1 API, paced by the API's own rate-limit header.
type Client struct {
	Base   string
	Key    string
	HTTP   *http.Client
	Log    *slog.Logger
	Pause  time.Duration
	Budget int
	sleep  func(context.Context, time.Duration) error
	mu     sync.Mutex // guards used: a report's pulls are fetched concurrently
	used   int
}

// NewClient is a client for the Forever host with a per-run request budget.
func NewClient(key string, budget int, log *slog.Logger) (*Client, error) {
	if key == "" {
		return nil, fmt.Errorf("wclimport: %s is not set", KeyEnv)
	}
	return &Client{
		Base: reports.WCLHost + "/v1/", Key: key, HTTP: &http.Client{Timeout: 2 * time.Minute},
		Log: log, Pause: defaultPause, Budget: budget,
	}, nil
}

// Used is how many requests the client has made.
func (c *Client) Used() int {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.used
}

// spend counts one request, or refuses it once the budget is spent.
func (c *Client) spend() error {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.Budget > 0 && c.used >= c.Budget {
		return ErrBudget
	}
	c.used++
	return nil
}

// Zones is /v1/zones.
func (c *Client) Zones(ctx context.Context) ([]Zone, error) {
	var out []Zone
	return out, c.get(ctx, "zones", nil, &out)
}

// Rankings is one page of an encounter's rankings by metric ("dps" or "hps").
func (c *Client) Rankings(ctx context.Context, encounter int64, metric string, page int) (Rankings, error) {
	var out Rankings
	q := url.Values{"metric": {metric}, "page": {strconv.Itoa(page)}}
	return out, c.get(ctx, "rankings/encounter/"+strconv.FormatInt(encounter, 10), q, &out)
}

// Fights is a report's fights and actors.
func (c *Client) Fights(ctx context.Context, code string) (Report, error) {
	var out Report
	return out, c.get(ctx, "report/fights/"+url.PathEscape(code), nil, &out)
}

// Events is every event of a report between start and end (milliseconds from its start),
// following the pages.
func (c *Client) Events(ctx context.Context, code string, start, end int64) ([]Event, error) {
	var all []Event
	for start < end {
		var page Events
		q := url.Values{"start": {strconv.FormatInt(start, 10)}, "end": {strconv.FormatInt(end, 10)}}
		if err := c.get(ctx, "report/events/"+url.PathEscape(code), q, &page); err != nil {
			return nil, err
		}
		all = append(all, page.Events...)
		if page.NextPageTimestamp <= start {
			break
		}
		start = page.NextPageTimestamp
	}
	return all, nil
}

// get reads one path into out. shown, the request without the key, is the only form of
// the request any log line or error carries.
func (c *Client) get(ctx context.Context, path string, q url.Values, out any) error {
	shown := path
	if len(q) > 0 {
		shown += "?" + q.Encode()
	}
	keyed := url.Values{}
	for k, v := range q {
		keyed[k] = v
	}
	keyed.Set("api_key", c.Key)
	for attempt := 1; ; attempt++ {
		if err := c.spend(); err != nil {
			return err
		}
		if err := c.wait(ctx, c.Pause); err != nil {
			return err
		}
		retry, err := c.once(ctx, c.Base+path+"?"+keyed.Encode(), shown, out)
		if err == nil || !retry || attempt == maxAttempts {
			return err
		}
		c.logger().Warn("wclimport", "op", "retry", "request", shown, "attempt", attempt, "err", err)
		if err := c.wait(ctx, time.Duration(attempt)*windowWait/2); err != nil {
			return err
		}
	}
}

// once makes one request. retry says whether a failure is worth another attempt.
func (c *Client) once(ctx context.Context, full, shown string, out any) (bool, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, full, nil)
	if err != nil {
		return false, fmt.Errorf("wclimport: request %s", shown)
	}
	resp, err := c.HTTP.Do(req)
	if err != nil {
		// The transport's error quotes the URL, key and all: never pass it on.
		return true, fmt.Errorf("wclimport: %s: the request failed", shown)
	}
	defer resp.Body.Close()
	if left, err := strconv.Atoi(resp.Header.Get("x-ratelimit-remaining")); err == nil && left < lowRemaining {
		c.logger().Info("wclimport", "op", "rate-limit", "remaining", left)
		if err := c.wait(ctx, windowWait); err != nil {
			return false, err
		}
	}
	switch {
	case resp.StatusCode == http.StatusTooManyRequests && retryAfter(resp) > maxRetryAfter:
		// The hourly cap (not the per-window header) is spent: retrying only extends the
		// lockout, so the run ends here and keeps what it imported.
		return false, fmt.Errorf("%w: WCL asks to wait %s", ErrBudget, retryAfter(resp))
	case resp.StatusCode == http.StatusTooManyRequests || resp.StatusCode >= 500:
		return true, fmt.Errorf("wclimport: %s: HTTP %d", shown, resp.StatusCode)
	case resp.StatusCode != http.StatusOK:
		return false, fmt.Errorf("wclimport: %s: HTTP %d", shown, resp.StatusCode)
	}
	if err := json.NewDecoder(io.LimitReader(resp.Body, maxBody)).Decode(out); err != nil {
		return true, fmt.Errorf("wclimport: %s: decode: %w", shown, err)
	}
	return false, nil
}

// maxRetryAfter is the longest Retry-After a request waits out; a longer one ends the run.
const maxRetryAfter = 2 * time.Minute

// retryAfter is the response's Retry-After in seconds, zero when absent or unreadable.
func retryAfter(resp *http.Response) time.Duration {
	secs, err := strconv.Atoi(resp.Header.Get("Retry-After"))
	if err != nil || secs < 0 {
		return 0
	}
	return time.Duration(secs) * time.Second
}

func (c *Client) wait(ctx context.Context, d time.Duration) error {
	if c.sleep != nil {
		return c.sleep(ctx, d)
	}
	t := time.NewTimer(d)
	defer t.Stop()
	select {
	case <-ctx.Done():
		return ctx.Err()
	case <-t.C:
		return nil
	}
}

func (c *Client) logger() *slog.Logger {
	if c.Log != nil {
		return c.Log
	}
	return slog.Default()
}

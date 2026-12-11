package wclimport

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

const testKey = "secret-test-key"

func testClient(t *testing.T, h http.HandlerFunc) *Client {
	t.Helper()
	srv := httptest.NewServer(h)
	t.Cleanup(srv.Close)
	c, err := NewClient(testKey, 0, nil)
	if err != nil {
		t.Fatal(err)
	}
	c.Base = srv.URL + "/v1/"
	c.sleep = func(context.Context, time.Duration) error { return nil }
	return c
}

func TestNewClientNeedsAKey(t *testing.T) {
	if _, err := NewClient("", 0, nil); err == nil {
		t.Fatal("a client without a key must not be built")
	}
}

func TestEventsFollowsThePages(t *testing.T) {
	c := testClient(t, func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Query().Get("api_key") != testKey {
			t.Errorf("key not sent")
		}
		switch r.URL.Query().Get("start") {
		case "100":
			fmt.Fprint(w, `{"events":[{"timestamp":100,"type":"cast"}],"nextPageTimestamp":150}`)
		case "150":
			fmt.Fprint(w, `{"events":[{"timestamp":150,"type":"heal"}]}`)
		default:
			t.Errorf("unexpected start %q", r.URL.Query().Get("start"))
		}
	})
	evs, err := c.Events(context.Background(), "abc", 100, 200)
	if err != nil {
		t.Fatal(err)
	}
	if len(evs) != 2 || evs[1].Type != "heal" || c.Used() != 2 {
		t.Fatalf("events = %+v, used %d", evs, c.Used())
	}
}

func TestErrorsNeverCarryTheKey(t *testing.T) {
	c := testClient(t, func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusForbidden)
	})
	_, err := c.Fights(context.Background(), "abc")
	if err == nil || strings.Contains(err.Error(), testKey) || !strings.Contains(err.Error(), "report/fights/abc") {
		t.Fatalf("err = %v", err)
	}
	c.Base = "http://127.0.0.1:1/v1/" // nothing listens: the transport error quotes the URL
	_, err = c.Fights(context.Background(), "abc")
	if err == nil || strings.Contains(err.Error(), testKey) {
		t.Fatalf("err = %v", err)
	}
}

func TestRetriesARateLimitedRequest(t *testing.T) {
	calls := 0
	c := testClient(t, func(w http.ResponseWriter, r *http.Request) {
		calls++
		if calls == 1 {
			w.WriteHeader(http.StatusTooManyRequests)
			return
		}
		fmt.Fprint(w, `[{"id":3001,"name":"Onyxia's Lair","encounters":[{"id":251084,"name":"Onyxia"}]}]`)
	})
	zones, err := c.Zones(context.Background())
	if err != nil || len(zones) != 1 || zones[0].Encounters[0].ID != 251084 {
		t.Fatalf("zones = %+v, err %v", zones, err)
	}
}

func TestALongRetryAfterEndsTheRunWithoutRetrying(t *testing.T) {
	calls := 0
	c := testClient(t, func(w http.ResponseWriter, r *http.Request) {
		calls++
		w.Header().Set("Retry-After", "2566")
		w.WriteHeader(http.StatusTooManyRequests)
	})
	_, err := c.Zones(context.Background())
	if !errors.Is(err, ErrBudget) || calls != 1 || strings.Contains(err.Error(), testKey) {
		t.Fatalf("err = %v after %d calls, want ErrBudget after one", err, calls)
	}
}

func TestBudgetStopsTheRun(t *testing.T) {
	c := testClient(t, func(w http.ResponseWriter, r *http.Request) { fmt.Fprint(w, `[]`) })
	c.Budget = 1
	if _, err := c.Zones(context.Background()); err != nil {
		t.Fatal(err)
	}
	if _, err := c.Zones(context.Background()); !errors.Is(err, ErrBudget) {
		t.Fatalf("err = %v, want ErrBudget", err)
	}
}

package reports

import (
	"net/http"
	"testing"
)

// metrics_mismatch says a fight of the report does not verify. Report intw7rravd2v kept it
// after every fight that had failed verified on a corrected send, so the whole night read
// "flagged" and no fight could be rated. Once no fight of the report is unverified the flag
// goes; a fight still unverified keeps it.
func TestTheMismatchFlagClearsOnceEveryFightVerifies(t *testing.T) {
	h := newHarness(t)
	id := h.createReport(Public)
	put := func(n string, b bundle, want int) {
		t.Helper()
		res := h.do(http.MethodPut, "/v1/reports/"+id+"/fights/"+n, b.contentType, b.body)
		res.Body.Close()
		if res.StatusCode != want {
			t.Fatalf("fight %s = %d, want %d", n, res.StatusCode, want)
		}
	}
	flag := func() string {
		t.Helper()
		rep, err := h.store.Get(t.Context(), id)
		if err != nil {
			t.Fatal(err)
		}
		if rep.Flagged == nil {
			return ""
		}
		return *rep.Flagged
	}

	put("1", makeBundle(t, 1, inflateDPS), http.StatusConflict)
	put("2", makeBundle(t, 2, inflateDPS), http.StatusConflict)
	put("1", makeBundle(t, 1, nil), http.StatusCreated)
	if got := flag(); got != "metrics_mismatch" {
		t.Fatalf("flag = %q with fight 2 still unverified, want metrics_mismatch", got)
	}
	put("2", makeBundle(t, 2, nil), http.StatusCreated)
	if got := flag(); got != "" {
		t.Fatalf("flag = %q with every fight verified, want none", got)
	}
}

// Only the mismatch flag is the ingest's to clear: a report the raw-sample job found
// tampered stays flagged whatever verifies after.
func TestAVerifiedFightLeavesAnotherFlagAlone(t *testing.T) {
	h := newHarness(t)
	id := h.createReport(Public)
	if err := h.store.Flag(t.Context(), id, "tampered"); err != nil {
		t.Fatal(err)
	}
	b := makeBundle(t, 1, nil)
	res := h.do(http.MethodPut, "/v1/reports/"+id+"/fights/1", b.contentType, b.body)
	res.Body.Close()
	rep, err := h.store.Get(t.Context(), id)
	if err != nil {
		t.Fatal(err)
	}
	if rep.Flagged == nil || *rep.Flagged != "tampered" {
		t.Fatalf("flag = %v, want tampered kept", rep.Flagged)
	}
}

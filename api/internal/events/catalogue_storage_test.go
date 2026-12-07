package events

import (
	"context"
	"testing"
)

// Every catalogued kind must fit the database: the activity inbox and the per-kind switches
// both check the kind's shape, and application.message.officer has two dots.
func TestEveryCatalogueKindIsStorable(t *testing.T) {
	pool := testPool(t)
	st := &Store{Pool: pool}
	uid := seedUser(t, pool, "kinds")
	for _, spec := range Catalogue {
		recordAll(t, st, uid, spec.Kind)
		change := SettingsChange{Prefs: []PrefChange{{Kind: spec.Kind, Channel: ChannelPush, Enabled: false}}}
		if err := st.SaveSettings(context.Background(), uid, change); err != nil {
			t.Fatalf("%s: %v", spec.Kind, err)
		}
	}
}

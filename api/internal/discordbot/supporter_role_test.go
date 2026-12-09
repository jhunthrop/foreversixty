package discordbot

import (
	"context"
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/guilds"
)

func TestRemoveGuildRoleTakesTheSupporterRole(t *testing.T) {
	ctx := context.Background()
	st := testStore(t)
	rest := &FakeREST{}
	svc := New(Deps{Store: st, REST: rest})
	officer, supporter := seedUser(t, st.Pool), seedUser(t, st.Pool)
	g := seedGuild(t, st.Pool, "Supported")
	const role = "123456789012345678"

	if got, err := svc.RemoveGuildRole(ctx, g, supporter, role); err != nil || got != guilds.OutcomeNoBot {
		t.Fatalf("no install: %q, %v", got, err)
	}
	if _, err := st.BindServer(ctx, g, "srv1", "S", officer); err != nil {
		t.Fatal(err)
	}
	if got, err := svc.RemoveGuildRole(ctx, g, supporter, role); err != nil || got != guilds.OutcomeNotLinked {
		t.Fatalf("no link: %q, %v", got, err)
	}
	if err := st.SaveLink(ctx, supporter, "998877", "Ash"); err != nil {
		t.Fatal(err)
	}
	if got, err := svc.GrantGuildRole(ctx, g, supporter, role); err != nil || got != guilds.OutcomeGranted {
		t.Fatalf("grant: %q, %v", got, err)
	}
	if got, err := svc.RemoveGuildRole(ctx, g, supporter, role); err != nil || got != guilds.OutcomeRemoved {
		t.Fatalf("remove: %q, %v", got, err)
	}
	calls := rest.Calls()
	last := calls[len(calls)-1]
	if last.Method != "RemoveMemberRole" || last.ServerID != "srv1" || last.UserID != "998877" || last.RoleID != role {
		t.Fatalf("call = %+v", last)
	}
	if got, err := svc.SetGuildRoleIcon(ctx, g, role); err != nil || got != guilds.OutcomeGranted {
		t.Fatalf("icon: %q, %v", got, err)
	}
	calls = rest.Calls()
	if icon := calls[len(calls)-1]; icon.Method != "SetRoleIcon" || icon.ServerID != "srv1" || icon.RoleID != role || len(icon.Icon) == 0 {
		t.Fatalf("icon call = %+v", icon)
	}
	rest.ErrFor = map[string]error{"SetRoleIcon": &APIError{Status: 400, Code: 50101, Message: "boost level"},
		"RemoveMemberRole":&APIError{Status: 403, Code: 50013, Message: "Missing Permissions"}}
	if got, err := svc.RemoveGuildRole(ctx, g, supporter, role); err != nil || got != guilds.OutcomeDiscordRefuse {
		t.Fatalf("refused: %q, %v", got, err)
	}
	if got, err := svc.SetGuildRoleIcon(ctx, g, role); err != nil || got != guilds.OutcomeDiscordRefuse {
		t.Fatalf("icon refused: %q, %v", got, err)
	}
}

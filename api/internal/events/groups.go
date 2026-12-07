package events

import "slices"

// Group is one filter of the app's Activity tab, matching its notification settings.
type Group string

// The groups. The app shows the first six as filters; account rows appear under All only.
// Messages (the application threads and invites to apply) are the web's Messages panel and are
// left out of All, so the bell and Messages never list the same thing.
const (
	GroupRaids    Group = "raids"
	GroupGear     Group = "gear"
	GroupLogs     Group = "logs"
	GroupLadder   Group = "ladder"
	GroupTiers    Group = "tiers"
	GroupOfficer  Group = "officer"
	GroupAccount  Group = "account"
	GroupMessages Group = "messages"
)

// Groups is every group, in the order the app lists them.
var Groups = []Group{GroupRaids, GroupGear, GroupLogs, GroupLadder, GroupTiers, GroupOfficer, GroupAccount, GroupMessages}

// kindGroups is the one table of which group each catalogue kind belongs to.
var kindGroups = map[Kind]Group{
	RaidPosted:                GroupRaids,
	RaidSignupNudge:           GroupRaids,
	RaidChanged:               GroupRaids,
	RaidRosterSet:             GroupRaids,
	RaidRosterMoved:           GroupRaids,
	RaidStarting:              GroupRaids,
	LootAwarded:               GroupGear,
	BisChanged:                GroupGear,
	BandEntered:               GroupGear,
	GameMilestone:             GroupGear,
	SimFinished:               GroupGear,
	ReportReady:               GroupLogs,
	CoachReady:                GroupLogs,
	RankingBest:               GroupLogs,
	RaidSummary:               GroupLogs,
	RaidShort:                 GroupOfficer,
	RaidLateChange:            GroupOfficer,
	RosterPending:             GroupOfficer,
	GuildApplicant:            GroupOfficer,
	RaidNotReady:              GroupOfficer,
	ApplicationMessageOfficer: GroupMessages,
	ApplicationMessage:        GroupMessages,
	LfgInvite:                 GroupMessages,
	CharacterLinked:           GroupAccount,
	GuildApproved:             GroupAccount,
	GuildSimPassed:            GroupLadder,
	TierMoved:                 GroupTiers,
}

// GroupOf is kind's group. A kind the catalogue no longer names reads as account, so an old
// row still shows under All.
func GroupOf(kind Kind) Group {
	if g, ok := kindGroups[kind]; ok {
		return g
	}
	return GroupAccount
}

// KnownGroup reports whether g is one of Groups.
func KnownGroup(g Group) bool { return slices.Contains(Groups, g) }

// KindsOf is every catalogue kind in group g, in catalogue order.
func KindsOf(g Group) []Kind {
	var out []Kind
	for _, s := range Catalogue {
		if kindGroups[s.Kind] == g {
			out = append(out, s.Kind)
		}
	}
	return out
}

// NotificationGroups is every group the bell lists under All: every group but messages.
func NotificationGroups() []Group {
	out := make([]Group, 0, len(Groups))
	for _, g := range Groups {
		if g != GroupMessages {
			out = append(out, g)
		}
	}
	return out
}

// kindNames is the kinds as the store's queries take them.
func kindNames(kinds []Kind) []string {
	out := make([]string, len(kinds))
	for i, k := range kinds {
		out[i] = string(k)
	}
	return out
}

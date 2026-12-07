// api/internal/lfg/service.go
//
// The Looking for guild directory and the listing rules above the store: the public page's
// filtered, paged list in the viewer's time zone, the owner's editor writes and an officer's
// invite to apply, told to the player through the events router.
package lfg

import (
	"context"
	"fmt"
	"log/slog"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/events"
	"github.com/jhunthrop/foreversixty/api/internal/guilds"
	"github.com/jhunthrop/foreversixty/api/internal/schedule"
)

const (
	// PageLimit and PageLimitMax are a page's default and largest size.
	PageLimit    = 24
	PageLimitMax = 48
)

// Service is Looking for guild's rules over its store.
type Service struct {
	Store *Store
	// Events tells a player of an officer's invite; nil sends nothing (the invite still counts).
	Events events.Publisher
	// Parses reads each listed character's best parse; nil leaves every card without one.
	Parses ParseReader
	// PublicBaseURL makes the invite's link absolute.
	PublicBaseURL string
	Log           *slog.Logger
	// Now is the clock; nil is time.Now.
	Now func() time.Time
}

func (s *Service) now() time.Time {
	if s.Now != nil {
		return s.Now()
	}
	return time.Now()
}

func (s *Service) log() *slog.Logger {
	if s.Log != nil {
		return s.Log
	}
	return slog.Default()
}

// ParseReader is the best boss-kill parse of each named character (guilds.Store.BestParsesOf).
type ParseReader interface {
	BestParsesOf(ctx context.Context, keys []string) (map[string]guilds.BestParse, error)
}

// Query is a validated directory request; Filter and Loc are the viewer's days, hours and zone.
type Query struct {
	Role, Class, Spec, Faction, Region, Ruleset, Language, PlayStyle string
	Filter                                                           schedule.Filter
	Loc                                                              *time.Location
	Page, Limit                                                      int
}

// Player is one directory row.
type Player struct {
	Character         Character       `json:"character"`
	Role              string          `json:"role"`
	AvailabilityLocal []schedule.Slot `json:"availability_local"`
	Note              string          `json:"note"`
	Language          string          `json:"language"`
	PlayStyle         *string         `json:"play_style"`
	UpdatedAt         time.Time       `json:"updated_at"`
	// BestParse is the character's best boss kill in any evidence report; null when none.
	BestParse *guilds.BestParse `json:"best_parse"`
}

// Page is the directory's answer. InviteFrom is the viewer's recruiting guilds as an officer,
// empty for everyone else: the cards draw "Invite to apply" only when it has one.
type Page struct {
	Players    []Player      `json:"players"`
	Total      int           `json:"total"`
	Page       int           `json:"page"`
	InviteFrom []InviteGuild `json:"invite_from"`
}

// Directory answers one page of the live listings q matches, newest first, availability in the
// viewer's zone. A listing with no availability is never dropped by a day or hour filter.
func (s *Service) Directory(ctx context.Context, q Query, viewer int64) (Page, error) {
	now := s.now()
	rows, err := s.Store.live(ctx, q, now)
	if err != nil {
		return Page{}, err
	}
	players := []Player{}
	for _, r := range rows {
		local := slotsIn(r.Listing, q.Loc, now)
		if q.Filter.Asks() && len(local) > 0 && !schedule.Fits(local, q.Filter) {
			continue
		}
		players = append(players, Player{Character: r.Character, Role: r.Role, AvailabilityLocal: local,
			Note: r.Note, Language: r.Language, PlayStyle: r.PlayStyle, UpdatedAt: r.UpdatedAt})
	}
	from := min((q.Page-1)*q.Limit, len(players))
	to := min(from+q.Limit, len(players))
	shown, err := s.withParses(ctx, players[from:to])
	if err != nil {
		return Page{}, err
	}
	out := Page{Players: shown, Total: len(players), Page: q.Page, InviteFrom: []InviteGuild{}}
	if viewer != 0 {
		if out.InviteFrom, err = s.Store.OfficerGuilds(ctx, viewer); err != nil {
			return Page{}, err
		}
	}
	return out, nil
}

// withParses is the page's rows with each character's best parse, one read for the page.
func (s *Service) withParses(ctx context.Context, rows []Player) ([]Player, error) {
	if s.Parses == nil || len(rows) == 0 {
		return rows, nil
	}
	keys := make([]string, len(rows))
	for i, r := range rows {
		keys[i] = r.Character.Key
	}
	best, err := s.Parses.BestParsesOf(ctx, keys)
	if err != nil {
		return nil, fmt.Errorf("lfg: best parses: %w", err)
	}
	out := make([]Player, len(rows))
	for i, r := range rows {
		if bp, ok := best[r.Character.Key]; ok {
			r.BestParse = &bp
		}
		out[i] = r
	}
	return out, nil
}

// Put validates and stores the owner's listing. Match emails need a verified email.
func (s *Service) Put(ctx context.Context, userID int64, key string, in Input) (Listing, error) {
	class, err := s.Store.ownedClass(ctx, userID, key)
	if err != nil {
		return Listing{}, err
	}
	l, err := in.Validate(class)
	if err != nil {
		return Listing{}, err
	}
	if l.EmailMatches {
		ok, err := s.Store.EmailVerified(ctx, userID)
		if err != nil {
			return Listing{}, err
		}
		if !ok {
			return Listing{}, ErrNoVerifiedEmail
		}
	}
	return s.Store.Put(ctx, userID, key, l, s.now())
}

// Delete switches the owner's listing off.
func (s *Service) Delete(ctx context.Context, userID int64, key string) error {
	if _, err := s.Store.ownedClass(ctx, userID, key); err != nil {
		return err
	}
	return s.Store.Delete(ctx, userID, key)
}

// Refresh starts the owner's listing's 30 days again.
func (s *Service) Refresh(ctx context.Context, userID int64, key string) (Listing, error) {
	if _, err := s.Store.ownedClass(ctx, userID, key); err != nil {
		return Listing{}, err
	}
	return s.Store.Refresh(ctx, userID, key, s.now())
}

// Mine is the editor's read: the account's listings and whether match emails can be on.
type Mine struct {
	Listings      []Listing `json:"listings"`
	EmailVerified bool      `json:"email_verified"`
}

// Mine answers the account's listings.
func (s *Service) Mine(ctx context.Context, userID int64) (Mine, error) {
	listings, err := s.Store.Mine(ctx, userID)
	if err != nil {
		return Mine{}, err
	}
	verified, err := s.Store.EmailVerified(ctx, userID)
	return Mine{Listings: listings, EmailVerified: verified}, err
}

// Invite records an officer's invite to apply and tells the player.
func (s *Service) Invite(ctx context.Context, officer, guildID int64, key string) error {
	mine, err := s.Store.OfficerGuilds(ctx, officer)
	if err != nil {
		return err
	}
	if !hasGuild(mine, guildID) {
		return ErrNotOfficer
	}
	now := s.now()
	inv, err := s.Store.Invite(ctx, guildID, key, officer, now)
	if err != nil {
		return err
	}
	s.tell(ctx, guildID, key, inv, now)
	return nil
}

func hasGuild(gs []InviteGuild, id int64) bool {
	for _, g := range gs {
		if g.ID == id {
			return true
		}
	}
	return false
}

// tell publishes the invite to the player; a failed publish is logged, the invite stands.
func (s *Service) tell(ctx context.Context, guildID int64, key string, inv Invited, now time.Time) {
	if s.Events == nil {
		return
	}
	e := events.Event{
		Kind: events.LfgInvite, Audience: events.Users(inv.UserID),
		DedupeKey: fmt.Sprintf("lfg-invite-%d-%s-%s", guildID, key, now.UTC().Format(time.DateOnly)),
		Title:     fmt.Sprintf("%s invites you to apply", inv.GuildName),
		Body:      fmt.Sprintf("<%s> saw %s is looking for a guild and asks you to apply.", inv.GuildName, inv.Character),
		Link:      s.PublicBaseURL + inv.GuildPath + "/recruit",
		Data:      map[string]string{"guild_id": fmt.Sprint(guildID), "character_key": key},
	}
	if err := s.Events.Publish(ctx, e); err != nil {
		s.log().Error("lfg", "op", "invite_publish", "guild_id", guildID, "err", err)
	}
}

// guildPath is the guild's page, the recruiting card's parent.
func guildPath(region, ruleset, name string) string {
	return guilds.GuildPagePath(guilds.Guild{Region: region, Ruleset: ruleset, Name: name})
}

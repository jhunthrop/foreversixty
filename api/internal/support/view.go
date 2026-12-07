package support

import (
	"context"
	"time"
)

// Next is the next level and the boosts still needed for it.
type Next struct {
	Level        int `json:"level"`
	BoostsNeeded int `json:"boosts_needed"`
}

// Mine is the viewer's own support of the guild.
type Mine struct {
	Character         string     `json:"character"`
	Boosts            int        `json:"boosts"`
	Status            string     `json:"status"`
	RenewsAt          *time.Time `json:"renews_at"`
	CancelAtPeriodEnd bool       `json:"cancel_at_period_end"`
}

// View is GET /v1/guilds/{id}/support: the guild's level and boosts, the next level, the
// counted supporters, the viewer's own support, and the numbers and perks from support.json.
type View struct {
	Level    int  `json:"level"`
	Boosts   int  `json:"boosts"`
	Override *int `json:"override"`
	// SupporterRoleID is the guild's Discord Supporter role, null with none set.
	SupporterRoleID *string             `json:"supporter_role_id"`
	Next            *Next               `json:"next"`
	Supporters      []Supporter         `json:"supporters"`
	Mine            *Mine               `json:"mine"`
	PriceCents      int                 `json:"price_cents"`
	Currency        string              `json:"currency"`
	MaxBoosts       int                 `json:"max_boosts"`
	Levels          []Threshold         `json:"levels"`
	Perks           map[string][]string `json:"perks"`
}

// View reads the guild's support for viewerID (0: signed out); ok is false for no such guild.
func (s *Service) View(ctx context.Context, guildID, viewerID int64) (View, bool, error) {
	g, ok, err := s.Store.Guild(ctx, guildID)
	if err != nil || !ok {
		return View{}, ok, err
	}
	supporters, err := s.Store.Supporters(ctx, guildID)
	if err != nil {
		return View{}, false, err
	}
	v := View{
		Level: g.Level, Boosts: g.Boosts, Override: g.Override, SupporterRoleID: g.DiscordRoleID, Supporters: supporters,
		PriceCents: Settings.PriceCents, Currency: Settings.Currency, MaxBoosts: Settings.MaxBoosts,
		Levels: Settings.Levels, Perks: Settings.Perks,
	}
	if level, need, more := NextLevel(g.Boosts); more && level > g.Level {
		v.Next = &Next{Level: level, BoostsNeeded: need}
	}
	if viewerID != 0 {
		if v.Mine, err = s.mine(ctx, guildID, viewerID); err != nil {
			return View{}, false, err
		}
	}
	return v, true, nil
}

// mine is the viewer's live support of the guild, nil with none.
func (s *Service) mine(ctx context.Context, guildID, userID int64) (*Mine, error) {
	row, ok, err := s.Store.LiveRow(ctx, guildID, userID)
	if err != nil || !ok {
		return nil, err
	}
	name, err := s.Store.CharacterName(ctx, row.CharacterKey)
	if err != nil {
		return nil, err
	}
	return &Mine{Character: name, Boosts: row.Boosts, Status: row.Status, RenewsAt: row.CurrentPeriodEnd,
		CancelAtPeriodEnd: row.CancelAtPeriodEnd}, nil
}

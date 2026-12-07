package main

import (
	"context"
	"errors"
	"log/slog"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/jhunthrop/foreversixty/api/internal/addon"
	"github.com/jhunthrop/foreversixty/api/internal/config"
	"github.com/jhunthrop/foreversixty/api/internal/discordbot"
	"github.com/jhunthrop/foreversixty/api/internal/guilds"
	"github.com/jhunthrop/foreversixty/api/internal/server"
	"github.com/jhunthrop/foreversixty/api/internal/support"
)

// supportJobs are guild support's Cloud Run job commands, rows of extraJobs.
var supportJobs = []jobCommand{{support.JobCommand, runSupportDaily}}

// newSupport builds guild support on the pool: Stripe when a key is set, the creator hooks, the
// guild standing rule and the Discord bot when each is there.
func newSupport(cfg config.Config, pool *pgxpool.Pool, deps *server.Deps, bot *discordbot.Service, log *slog.Logger) *support.Service {
	svc := &support.Service{
		Store: &support.Store{Pool: pool}, PriceID: cfg.Support.PriceID, WebhookSecret: cfg.Support.WebhookSecret,
		PublicBaseURL: cfg.PublicBaseURL, Log: log,
	}
	if cfg.StripeConfigured() {
		svc.Gateway = support.NewStripeGateway(cfg.StripeSecretKey)
	}
	if deps != nil && deps.Creators != nil {
		svc.Creators = deps.Creators
	}
	if deps != nil && deps.Guilds != nil {
		svc.Standing = deps.Guilds
	}
	if bot != nil {
		svc.Roles = bot
	}
	return svc
}

// wireSupport gives the roster and character page their supporter mark from support's rows,
// hooks the leave rule into the roster, and mounts the routes when SUPPORT_ENABLED is on.
func wireSupport(cfg config.Config, pool *pgxpool.Pool, deps *server.Deps, log *slog.Logger) {
	svc := newSupport(cfg, pool, deps, deps.DiscordBot, log)
	if deps.Guilds != nil {
		deps.Guilds.Supporters = svc.Store
		deps.Guilds.Support = svc
	}
	if deps.Rankings != nil {
		deps.Rankings.Supporters = svc.Store
	}
	if deps.Addon != nil {
		deps.Addon.Support = supportMessages{svc.Store}
	}
	if !cfg.Support.Enabled {
		log.Warn("support", "state", "off", "effect", "guild support routes answer 404; set SUPPORT_ENABLED=true")
		return
	}
	deps.Support = svc
	log.Info("support", "state", "on", "stripe", svc.Gateway != nil, "bot", svc.Roles != nil)
}

// supportMessages is support.Store as the addon inbox's SupportSource.
type supportMessages struct{ store *support.Store }

func (m supportMessages) Thanks(ctx context.Context, keys []string, since time.Time) ([]addon.SupportThanks, error) {
	rows, err := m.store.Thanks(ctx, keys, since)
	out := make([]addon.SupportThanks, len(rows))
	for i, t := range rows {
		out[i] = addon.SupportThanks{ID: t.ID, CharacterKey: t.CharacterKey, GuildName: t.GuildName, Boosts: t.Boosts}
	}
	return out, err
}

func (m supportMessages) Rosters(ctx context.Context, keys []string) ([]addon.SupportRoster, error) {
	rows, err := m.store.Rosters(ctx, keys)
	out := make([]addon.SupportRoster, len(rows))
	for i, r := range rows {
		out[i] = addon.SupportRoster{CharacterKey: r.CharacterKey, GuildName: r.GuildName, Level: r.Level, Supporters: r.Supporters}
	}
	return out, err
}

// runSupportDaily is the support-daily job: one reconcile pass, its counts logged, then the
// guild views purge (rows past their retention and every day salt before today).
func runSupportDaily(ctx context.Context, log *slog.Logger, _ []string) error {
	cfg, pool, err := start(ctx)
	if err != nil {
		return err
	}
	defer pool.Close()
	var bot *discordbot.Service
	if cfg.DiscordBotConfigured() {
		bot = discordbot.New(discordbot.Deps{
			Store: &discordbot.Store{Pool: pool, Log: log},
			REST:  discordbot.NewHTTPREST(cfg.DiscordApplicationID, cfg.DiscordBotToken), Log: log,
		})
	}
	svc := newSupport(cfg, pool, nil, bot, log)
	res, err := svc.Reconcile(ctx)
	log.Info(support.JobCommand, "synced", res.Synced, "ended", res.Ended, "guilds", res.Guilds, "failed", res.Failed)
	purged, purgeErr := (&guilds.Store{Pool: pool}).PurgeViews(ctx, time.Now())
	log.Info(support.JobCommand, "guild_views_purged", purged)
	return errors.Join(err, purgeErr)
}

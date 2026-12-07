// api/cmd/api/recruit_radar.go
package main

import (
	"context"
	"fmt"
	"log/slog"

	"github.com/jhunthrop/foreversixty/api/internal/discordbot"
	"github.com/jhunthrop/foreversixty/api/internal/lfg"
)

// runRecruitRadar is the recruit-radar job (Cloud Scheduler, daily): one Radar pass over the
// level II and III guilds, its counts logged. A second run the same day posts nothing twice.
func runRecruitRadar(ctx context.Context, log *slog.Logger, _ []string) error {
	cfg, pool, err := start(ctx)
	if err != nil {
		return err
	}
	defer pool.Close()
	if !cfg.DiscordBotConfigured() {
		return fmt.Errorf("%s: the Discord bot is not configured", lfg.RadarJobCommand)
	}
	bot := discordbot.New(discordbot.Deps{
		Store: &discordbot.Store{Pool: pool, Log: log},
		REST:  discordbot.NewHTTPREST(cfg.DiscordApplicationID, cfg.DiscordBotToken), Log: log,
		APIBaseURL: cfg.APIBaseURL, PublicBaseURL: cfg.PublicBaseURL,
	})
	radar := &lfg.Radar{Store: &lfg.Store{Pool: pool}, Poster: bot, PublicBaseURL: cfg.PublicBaseURL, Log: log}
	res, err := radar.Run(ctx)
	log.Info(lfg.RadarJobCommand, "guilds", res.Guilds, "sent", res.Sent, "failed", res.Failed)
	return err
}

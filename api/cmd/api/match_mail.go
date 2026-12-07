// api/cmd/api/match_mail.go
package main

import (
	"context"
	"fmt"
	"log/slog"

	"github.com/jhunthrop/foreversixty/api/internal/lfg"
	"github.com/jhunthrop/foreversixty/api/internal/mail"
)

// runMatchMail is the match-mail job (Cloud Scheduler, weekly): each player due one gets their
// match email, its counts logged. A player is mailed at most once in 7 days however often it runs.
func runMatchMail(ctx context.Context, log *slog.Logger, _ []string) error {
	cfg, pool, err := start(ctx)
	if err != nil {
		return err
	}
	defer pool.Close()
	if cfg.ResendAPIKey == "" {
		return fmt.Errorf("%s: RESEND_API_KEY is not set", lfg.MatchMailJobCommand)
	}
	job := &lfg.MatchMail{Store: &lfg.Store{Pool: pool}, Mailer: mail.NewResend(cfg.ResendAPIKey, cfg.MailSender(), nil),
		PublicBaseURL: cfg.PublicBaseURL, APIBaseURL: cfg.APIBaseURL, Log: log}
	res, err := job.Run(ctx)
	log.Info(lfg.MatchMailJobCommand, "players", res.Players, "sent", res.Sent, "no_match", res.NoMatch, "failed", res.Failed)
	return err
}

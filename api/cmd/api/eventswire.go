// api/cmd/api/eventswire.go
//
// The events router's wiring, shared by serve and the jobs: the account webhook is the
// Discord channel whenever notifications are on (as before the router), and push joins
// only with APP_NOTIFICATIONS_ENABLED=1 and at least one sender: FCM as the runtime
// identity, APNs once its key is set. The Activity inbox records every routed event whatever
// the flag, so the web's bell (design/specs/2026-12-07-top-bar.md) reads it before app push;
// the notification choices and push token routes stay unmounted until the flag is on.
package main

import (
	"context"
	"fmt"
	"log/slog"

	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/oauth2/google"

	"github.com/jhunthrop/foreversixty/api/internal/config"
	"github.com/jhunthrop/foreversixty/api/internal/events"
	"github.com/jhunthrop/foreversixty/api/internal/notify"
	"github.com/jhunthrop/foreversixty/api/internal/push"
	"github.com/jhunthrop/foreversixty/api/internal/server"
)

// newEventsRouter builds the router over n's webhook (n nil: no Discord channel), when the
// flag is on the push senders, and the Activity inbox over pool. It is nil only with no pool
// and no channel.
func newEventsRouter(ctx context.Context, cfg config.Config, pool *pgxpool.Pool, n *notify.Service, log *slog.Logger) *events.Router {
	sinks := map[events.Channel]events.Sink{}
	if n != nil {
		sinks[events.ChannelDiscord] = &notify.DiscordSink{Deliverer: n.Deliverer()}
	}
	if cfg.Push.Enabled {
		if senders := pushSenders(ctx, cfg.Push, log); len(senders) > 0 {
			sinks[events.ChannelPush] = &push.Sink{Store: &push.Store{Pool: pool}, Senders: senders, Log: log}
		}
	}
	if pool == nil {
		if len(sinks) == 0 {
			return nil
		}
		return &events.Router{Store: &events.Store{}, Sinks: sinks, Log: log}
	}
	store := &events.Store{Pool: pool}
	return &events.Router{Store: store, Sinks: sinks, Inbox: store, Log: log}
}

// pushSenders is a sender per platform that can send. A key that does not parse, or no
// runtime credentials for FCM, is logged and leaves that platform off; nothing fails.
func pushSenders(ctx context.Context, cfg config.PushConfig, log *slog.Logger) map[push.Platform]push.Sender {
	senders := map[push.Platform]push.Sender{}
	if cfg.APNsConfigured() {
		host := push.APNsProductionURL
		if cfg.APNsSandbox {
			host = push.APNsSandboxURL
		}
		apns, err := push.NewAPNs(push.APNsConfig{KeyP8: cfg.APNsKeyP8, KeyID: cfg.APNsKeyID, TeamID: cfg.APNsTeamID,
			Topic: cfg.APNsTopic, BaseURL: host}, nil)
		if err != nil {
			log.Error("push", "state", "APNs off", "variable", "APNS_KEY_P8", "err", err)
		} else {
			senders[push.IOS] = apns
		}
	}
	if fcm, err := newFCMSender(ctx, cfg.FCMProjectID); err != nil {
		log.Error("push", "state", "FCM off", "effect", "Android push is skipped", "err", err)
	} else {
		senders[push.Android] = fcm
	}
	if senders[push.IOS] == nil {
		log.Warn("push", "state", "APNs off", "effect", "iOS push is skipped until APNS_KEY_P8, APNS_KEY_ID and APNS_TEAM_ID are set")
	}
	if len(senders) == 0 {
		log.Warn("push", "state", "no push sender", "effect", "events reach Discord only")
	}
	return senders
}

// findCredentials is Application Default Credentials; tests replace it.
var findCredentials = google.FindDefaultCredentials

// newFCMSender is the FCM sender as the runtime identity, through the FCM v1 API.
func newFCMSender(ctx context.Context, project string) (*push.FCMSender, error) {
	creds, err := findCredentials(ctx, push.FCMScope)
	if err != nil {
		return nil, fmt.Errorf("push: no application default credentials: %w", err)
	}
	return push.NewFCM(creds, project, push.FCMBaseURL, nil)
}

// newJobNotifier is the sim and parse jobs' notify port: their events through the router.
// It is nil when the router has no channel, so the jobs' optional Notify stays a true nil.
func newJobNotifier(ctx context.Context, cfg config.Config, pool *pgxpool.Pool, log *slog.Logger) *notify.EventProducer {
	n := newNotifyService(cfg, pool, log)
	router := newEventsRouter(ctx, cfg, pool, n, log)
	if router == nil {
		return nil
	}
	return &notify.EventProducer{Publisher: router, PublicBaseURL: cfg.PublicBaseURL, Log: log}
}

// wireEvents mounts the Activity inbox for every signed-in session and connects serve's
// producers to the router; with the flag on it also mounts the notification choices and push
// token routes and lets a device token answer a raid sign-up. deps.Notify must already be
// wired. It answers the router for the producers wired later (the activity loop), nil when no
// router exists.
func wireEvents(ctx context.Context, cfg config.Config, pool *pgxpool.Pool, deps *server.Deps, log *slog.Logger) events.Publisher {
	store := &events.Store{Pool: pool}
	deps.Notifications = &events.Handler{Activity: store, Log: log}
	if deps.Guilds != nil {
		deps.Guilds.Inbox = store
	}
	if cfg.Push.Enabled {
		deps.Notifications.Store = store
		deps.PushTokens = &push.Handler{Store: &push.Store{Pool: pool}, Log: log}
		if deps.Guilds != nil {
			deps.Guilds.AppSignups = true
		}
	}
	router := newEventsRouter(ctx, cfg, pool, deps.Notify, log)
	if router == nil {
		return nil
	}
	connectProducers(deps, router, cfg.PublicBaseURL)
	return router
}

// connectProducers gives every producer serve holds the router.
func connectProducers(deps *server.Deps, router events.Publisher, publicBaseURL string) {
	if deps.Guilds != nil {
		deps.Guilds.Events = router
	}
	if deps.Addon != nil {
		deps.Addon.Events, deps.Addon.PublicBaseURL = router, publicBaseURL
	}

}

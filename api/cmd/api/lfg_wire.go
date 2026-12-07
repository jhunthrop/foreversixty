// api/cmd/api/lfg_wire.go
package main

import (
	"log/slog"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/jhunthrop/foreversixty/api/internal/config"
	"github.com/jhunthrop/foreversixty/api/internal/events"
	"github.com/jhunthrop/foreversixty/api/internal/lfg"
	"github.com/jhunthrop/foreversixty/api/internal/server"
)

// lfgJobs are Looking for guild's Cloud Run job commands, rows of extraJobs.
var lfgJobs = []jobCommand{{lfg.RadarJobCommand, runRecruitRadar}}

// wireLfg mounts Looking for guild: the directory, the listing editor and the officers' invites,
// told to players through the events router when there is one.
func wireLfg(cfg config.Config, pool *pgxpool.Pool, publisher events.Publisher, deps *server.Deps, log *slog.Logger) {
	deps.Lfg = &lfg.Service{Store: &lfg.Store{Pool: pool}, Events: publisher, PublicBaseURL: cfg.PublicBaseURL, Log: log}
}

// api/internal/guilds/views_handler.go
//
// POST /v1/guilds/{id}/views, the web's view beacon (views.go): body {source, character?}. A
// well-formed beacon always answers 204, whether it was counted or dropped, so a crawler learns
// nothing from it. It is dropped unless its Referer is a page of our own site (a guild page for
// "page"), and the route is rate limited per IP.
package guilds

import (
	"encoding/json"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/auth"
	"github.com/jhunthrop/foreversixty/api/internal/httpx"
)

const (
	// viewsPerMinute is the per-IP beacon budget: a directory page of cards and a guild page or
	// two fit well inside it.
	viewsPerMinute = 120
	// maxViewBody bounds the beacon's tiny body.
	maxViewBody = 1 << 10
	// guildPagePrefix is the guild page's path on the site.
	guildPagePrefix = "/guild/"
	// maxViewUserAgent bounds the user agent that goes into a signed-out viewer's hash.
	maxViewUserAgent = 512
)

// viewBody is the beacon's body, read as JSON whatever its content type (the web sends it with
// fetch keepalive, web/src/lib/guild/view-beacon.ts).
type viewBody struct {
	Source    string `json:"source"`
	Character string `json:"character"`
}

// mountViewRoutes registers the beacon, the officers' analytics and the public link preview.
func mountViewRoutes(mux *http.ServeMux, s *Service, trustedProxyHops int) {
	limit := httpx.RateLimitPer(viewsPerMinute, time.Minute, trustedProxyHops)
	mux.Handle("POST /v1/guilds/{id}/views", limit(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		s.recordView(w, r, trustedProxyHops)
	})))
	mux.HandleFunc("GET /v1/guilds/{id}/analytics", auth.RequireSession(s.analytics))
	mux.HandleFunc("GET /v1/guilds/{id}/og.png", s.ogImage)
	mux.HandleFunc("GET /v1/guilds/{id}/raids/{raid}/header.png", s.raidHeader)
}

func (s *Service) recordView(w http.ResponseWriter, r *http.Request, trustedProxyHops int) {
	guildID, ok := guildIDFrom(r)
	if !ok {
		writeGuildNotFound(w, r)
		return
	}
	var body viewBody
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxViewBody))
	if err != nil || json.Unmarshal(raw, &body) != nil || !validViewSource(body.Source) {
		writeBadParam(w, r, &errParam{"source", "page or card"})
		return
	}
	if !s.fromOwnPage(r.Referer(), body.Source) {
		w.WriteHeader(http.StatusNoContent)
		return
	}
	ua := r.UserAgent()
	if len(ua) > maxViewUserAgent {
		ua = ua[:maxViewUserAgent]
	}
	in := ViewIn{
		GuildID: guildID, Source: body.Source, UserID: auth.ActorFrom(r.Context()).UserID,
		CharacterKey: strings.TrimSpace(body.Character), IP: httpx.ClientIP(r, trustedProxyHops),
		UserAgent: ua, At: time.Now(),
	}
	if err := s.Store.RecordView(r.Context(), in); err != nil {
		// Counted or not, the beacon's answer is the same; the failure is only logged.
		s.logger().Warn("guilds", "op", "record_view", "guild", guildID, "err", err)
	}
	w.WriteHeader(http.StatusNoContent)
}

// fromOwnPage reports whether referer is a page of the site at PublicBaseURL: a guild page for a
// page view, any page for a card (the directory and the home page's Featured places).
func (s *Service) fromOwnPage(referer, source string) bool {
	site, err := url.Parse(s.PublicBaseURL)
	if err != nil || site.Host == "" {
		return false
	}
	ref, err := url.Parse(referer)
	if err != nil || ref.Scheme != site.Scheme || ref.Host != site.Host {
		return false
	}
	if source == ViewSourcePage {
		return strings.HasPrefix(ref.Path, guildPagePrefix)
	}
	return true
}

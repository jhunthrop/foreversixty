// api/internal/guilds/header.go
//
// A guild's header image and tag (docs/superpowers/plans/2026-12-06-guild-support.md Task 6), the
// level I perks of guild support: officers upload a 1600 x 400 banner (stored in R2 the way the
// crest is, content-hash keys, served publicly) and set a 2 to 5 character tag. Both are stored at
// any level; readers (the guild page, the recruiting card, raid posts, the roster) show them only
// while the guild's effective support level is at least 1.
package guilds

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"regexp"
	"strings"

	"github.com/jackc/pgx/v5"

	"github.com/jhunthrop/foreversixty/api/internal/auth"
	"github.com/jhunthrop/foreversixty/api/internal/httpx"
	"github.com/jhunthrop/foreversixty/api/internal/imagex"
	"github.com/jhunthrop/foreversixty/logs/engine/store"
)

// HeaderMinLevel is the support level the header image and tag show from.
const HeaderMinLevel = 1

// guildImage names one stored guild image column pair: crest_key / crest_updated_at, or
// header_key / header_updated_at. Only these constants ever reach the SQL below.
type guildImage string

const (
	crestImage  guildImage = "crest"
	headerImage guildImage = "header"
)

// swapImageKey stores key (nil clears it) for the guild's image and stamps its updated_at,
// reporting the key stored before so the caller can delete that R2 object.
func (s *Store) swapImageKey(ctx context.Context, guildID int64, image guildImage, key *string) (*string, error) {
	col := string(image) + "_key"
	var previous *string
	err := s.Pool.QueryRow(ctx, fmt.Sprintf(`
		with prev as (select %[1]s from guilds where id = $1)
		update guilds set %[1]s = $2, %[2]s_updated_at = now()
		where id = $1
		returning (select %[1]s from prev)`, col, image), guildID, key).Scan(&previous)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, fmt.Errorf("guilds: set %s for %d: %w", image, guildID, err)
	}
	return previous, nil
}

// readImageUpload reads the multipart "image" field of a crest or header PUT, answering the
// request itself (and returning false) when the body is too large or malformed.
func (s *Service) readImageUpload(w http.ResponseWriter, r *http.Request, op, failMessage string) ([]byte, bool) {
	r.Body = http.MaxBytesReader(w, r.Body, maxCrestUploadBytes)
	if err := r.ParseMultipartForm(maxCrestUploadBytes); err != nil {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid",
			"that upload is too large or is not valid multipart form data", nil)
		return nil, false
	}
	defer func() {
		if r.MultipartForm != nil {
			_ = r.MultipartForm.RemoveAll()
		}
	}()
	file, _, err := r.FormFile("image")
	if err != nil {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid",
			"send the image as a multipart field named \"image\"", nil)
		return nil, false
	}
	defer file.Close()
	data, err := io.ReadAll(file)
	if err != nil {
		s.fail(w, r, op, err, failMessage)
		return nil, false
	}
	return data, true
}

func headerKeyFor(guildID int64, sha256Hex string) string {
	return fmt.Sprintf("guilds/%d/header/%s.webp", guildID, sha256Hex[:crestKeyHashChars])
}

// HeaderURL is the served URL of guildID's header, nil without one; the same shape as CrestURL.
func HeaderURL(apiBaseURL string, guildID int64, headerKey *string) *string {
	if headerKey == nil {
		return nil
	}
	url := fmt.Sprintf("%s/v1/guilds/%d/header.webp?v=%s", apiBaseURL, guildID, crestVersion(*headerKey))
	return &url
}

// SupportPerks are a guild's level I perks as readers show them: the header URL and tag, both
// nil below HeaderMinLevel.
type SupportPerks struct {
	HeaderURL *string
	Tag       *string
}

// supportPerksOf applies the level gate to a guild's stored header and tag.
func supportPerksOf(apiBaseURL string, g Guild) SupportPerks {
	if g.SupportLevel < HeaderMinLevel {
		return SupportPerks{}
	}
	return SupportPerks{HeaderURL: HeaderURL(apiBaseURL, g.ID, g.HeaderKey), Tag: g.Tag}
}

// headerKey reads guildID's stored header object key, nil when none is set.
func (s *Store) headerKey(ctx context.Context, guildID int64) (*string, error) {
	var key *string
	err := s.Pool.QueryRow(ctx, `select header_key from guilds where id = $1`, guildID).Scan(&key)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, fmt.Errorf("guilds: read header key for %d: %w", guildID, err)
	}
	return key, nil
}

// tagPattern is the stored tag's rule (the column's check): 2 to 5 letters or digits.
var tagPattern = regexp.MustCompile(`^[A-Za-z0-9]{2,5}$`)

// setTag stores guildID's tag; nil clears it.
func (s *Store) setTag(ctx context.Context, guildID int64, tag *string) error {
	tg, err := s.Pool.Exec(ctx, `update guilds set tag = $2 where id = $1`, guildID, tag)
	if err != nil {
		return fmt.Errorf("guilds: set tag for %d: %w", guildID, err)
	}
	if tg.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// officerImageGate answers the request itself and returns false unless the actor is a verified
// officer or leader of the guild, its claim is not frozen, and object storage is configured.
func (s *Service) officerImageGate(w http.ResponseWriter, r *http.Request, guildID int64, op string) bool {
	allowed, err := s.verifiedOfficerOrLeader(r, guildID)
	if err != nil {
		s.fail(w, r, op, err, "could not save that just now")
		return false
	}
	if !allowed {
		httpx.WriteError(w, r, http.StatusForbidden, "forbidden",
			"you must be a verified officer of this guild to change its header", nil)
		return false
	}
	if !s.officerNotFrozen(w, r, guildID, op, "could not save that just now") {
		return false
	}
	if s.R2 == nil {
		httpx.WriteError(w, r, http.StatusServiceUnavailable, "unavailable",
			"guild images are not configured on this deployment", nil)
		return false
	}
	return true
}

func (s *Service) putHeader(w http.ResponseWriter, r *http.Request) {
	guildID, ok := guildIDFrom(r)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
		return
	}
	if !s.officerImageGate(w, r, guildID, "header_put") {
		return
	}
	data, ok := s.readImageUpload(w, r, "header_put", "could not save that header just now")
	if !ok {
		return
	}
	processed, procErr := imagex.ProcessHeader(data)
	var verr *imagex.ValidationError
	if errors.As(procErr, &verr) {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", verr.Message, nil)
		return
	}
	if procErr != nil {
		s.fail(w, r, "header_put", procErr, "could not process that image")
		return
	}
	key := headerKeyFor(guildID, processed.SHA256)
	if err := s.R2.Put(r.Context(), key, processed.WebP, store.PutOptions{
		ContentType: "image/webp", CacheControl: crestCacheControl,
	}); err != nil {
		s.fail(w, r, "header_put", err, "could not save that header just now")
		return
	}
	previous, err := s.Store.swapImageKey(r.Context(), guildID, headerImage, &key)
	if !s.answeredStoreError(w, r, "header_put", err) {
		return
	}
	if previous != nil && *previous != key {
		s.deleteOrphanedCrest(r.Context(), *previous)
	}
	s.logger().Info("guilds", "op", "header_put", "guild_id", guildID, "user_id", auth.ActorFrom(r.Context()).UserID)
	httpx.WriteOK(w, r, http.StatusOK, map[string]any{"header_url": HeaderURL(s.Store.APIBaseURL, guildID, &key)})
}

func (s *Service) deleteHeader(w http.ResponseWriter, r *http.Request) {
	guildID, ok := guildIDFrom(r)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
		return
	}
	if !s.officerImageGate(w, r, guildID, "header_delete") {
		return
	}
	previous, err := s.Store.swapImageKey(r.Context(), guildID, headerImage, nil)
	if !s.answeredStoreError(w, r, "header_delete", err) {
		return
	}
	if previous != nil {
		s.deleteOrphanedCrest(r.Context(), *previous)
	}
	w.WriteHeader(http.StatusNoContent)
}

// getHeader serves a guild's header publicly, like getCrest.
func (s *Service) getHeader(w http.ResponseWriter, r *http.Request) {
	guildID, ok := guildIDFrom(r)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
		return
	}
	if s.R2 == nil {
		httpx.WriteError(w, r, http.StatusServiceUnavailable, "unavailable",
			"guild images are not configured on this deployment", nil)
		return
	}
	key, err := s.Store.headerKey(r.Context(), guildID)
	if !s.answeredStoreError(w, r, "header_get", err) {
		return
	}
	if key == nil {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "this guild has no header", nil)
		return
	}
	s.serveImage(w, r, *key, "header_get")
}

// serveImage answers a stored, content-addressed guild image with its year-long cache headers.
func (s *Service) serveImage(w http.ResponseWriter, r *http.Request, key, op string) {
	etag := crestETag(key)
	w.Header().Set("Cache-Control", crestCacheControl)
	w.Header().Set("ETag", etag)
	if inm := r.Header.Get("If-None-Match"); inm != "" && inm == etag {
		w.WriteHeader(http.StatusNotModified)
		return
	}
	body, err := s.R2.Get(r.Context(), key)
	if err != nil {
		w.Header().Del("Cache-Control")
		w.Header().Del("ETag")
		s.fail(w, r, op, err, "could not load that image just now")
		return
	}
	defer body.Close()
	w.Header().Set("Content-Type", "image/webp")
	w.WriteHeader(http.StatusOK)
	_, _ = io.Copy(w, body)
}

// tagRequest is PUT /v1/guilds/{id}/tag's body; "" clears the tag.
type tagRequest struct {
	Tag string `json:"tag"`
}

func (s *Service) putTag(w http.ResponseWriter, r *http.Request) {
	guildID, ok := guildIDFrom(r)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
		return
	}
	allowed, err := s.verifiedOfficerOrLeader(r, guildID)
	if err != nil {
		s.fail(w, r, "tag_put", err, "could not save that tag just now")
		return
	}
	if !allowed {
		httpx.WriteError(w, r, http.StatusForbidden, "forbidden",
			"you must be a verified officer of this guild to change its tag", nil)
		return
	}
	if !s.officerNotFrozen(w, r, guildID, "tag_put", "could not save that tag just now") {
		return
	}
	var req tagRequest
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<10))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&req); err != nil {
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "the request body could not be read", nil)
		return
	}
	tag := strings.TrimSpace(req.Tag)
	var stored *string
	if tag != "" {
		if !tagPattern.MatchString(tag) {
			httpx.WriteError(w, r, http.StatusUnprocessableEntity, "invalid", "check the fields",
				map[string]string{"tag": "2 to 5 letters or digits"})
			return
		}
		stored = &tag
	}
	if !s.answeredStoreError(w, r, "tag_put", s.Store.setTag(r.Context(), guildID, stored)) {
		return
	}
	httpx.WriteOK(w, r, http.StatusOK, map[string]any{"tag": stored})
}

// answeredStoreError answers ErrNotFound as 404 and any other error as a 500, returning true when
// err is nil and the handler should go on.
func (s *Service) answeredStoreError(w http.ResponseWriter, r *http.Request, op string, err error) bool {
	switch {
	case err == nil:
		return true
	case errors.Is(err, ErrNotFound):
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
	default:
		s.fail(w, r, op, err, "that didn't work just now")
	}
	return false
}

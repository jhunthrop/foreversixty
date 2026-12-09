package support

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net/url"
	"strconv"
	"strings"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/character"
	"github.com/jhunthrop/foreversixty/api/internal/creators"
	"github.com/jhunthrop/foreversixty/api/internal/guilds"
	"github.com/jhunthrop/foreversixty/api/internal/notify"
)

// The service's own refusals; handler.go answers each as what it means.
var (
	ErrNotMember         = errors.New("support: that character is not yours in this guild")
	ErrAlreadySupporting = errors.New("support: already supporting this guild")
	ErrNotSupporting     = errors.New("support: not supporting this guild")
	ErrBadCode           = errors.New("support: no such creator code")
	ErrNotOfficer        = errors.New("support: officers only")
)

// FieldError names the request fields that are wrong.
type FieldError struct{ Fields map[string]string }

func (e *FieldError) Error() string { return "support: invalid fields" }

// Creators is the creator program as support calls it.
type Creators interface {
	CodeIsLive(ctx context.Context, code string) (bool, error)
	CodeRedeemed(ctx context.Context, userID int64, code string) error
	InvoicePaid(ctx context.Context, userID int64, invoiceID string) error
	ChargeRefunded(ctx context.Context, chargeID string) error
}

// Standing is the guild's own rule for who is a verified officer (guilds.Service).
type Standing interface {
	GuildStanding(ctx context.Context, guildID, userID int64) (notify.GuildStanding, bool, error)
}

// RoleBot grants and removes a Discord role in the guild's own server for an account's linked
// Discord user (discordbot.Service); the word is guilds' outcome.
type RoleBot interface {
	GrantGuildRole(ctx context.Context, guildID, userID int64, roleID string) (string, error)
	RemoveGuildRole(ctx context.Context, guildID, userID int64, roleID string) (string, error)
	// SetGuildRoleIcon gives the role the Supporter seal as its icon.
	SetGuildRoleIcon(ctx context.Context, guildID int64, roleID string) (string, error)
}

// Service is guild support. Gateway nil (Stripe not configured) refuses every write.
type Service struct {
	Store   *Store
	Gateway Gateway
	// PriceID is the boost price; WebhookSecret signs the support endpoint.
	PriceID       string
	WebhookSecret string
	PublicBaseURL string
	Creators      Creators
	Standing      Standing
	// Roles is the Discord bot; nil leaves the Supporter role alone.
	Roles RoleBot
	Log   *slog.Logger
	Now   func() time.Time
}

func (s *Service) logger() *slog.Logger {
	if s.Log == nil {
		return slog.Default()
	}
	return s.Log
}

func (s *Service) now() time.Time {
	if s.Now == nil {
		return time.Now()
	}
	return s.Now()
}

// Ref is who a subscription belongs to: its metadata.
type Ref struct {
	GuildID      int64
	UserID       int64
	CharacterKey string
	Code         string
}

// metadata is the ref as Stripe metadata.
func (r Ref) metadata() map[string]string {
	m := map[string]string{
		metaKind: kindValue, metaGuild: strconv.FormatInt(r.GuildID, 10),
		metaUser: strconv.FormatInt(r.UserID, 10), metaCharacter: r.CharacterKey,
	}
	if r.Code != "" {
		m[metaCode] = r.Code
	}
	return m
}

// refFrom reads a ref from metadata; ok is false for anything that is not guild support.
func refFrom(m map[string]string) (Ref, bool) {
	if m[metaKind] != kindValue {
		return Ref{}, false
	}
	guildID, err1 := strconv.ParseInt(m[metaGuild], 10, 64)
	userID, err2 := strconv.ParseInt(m[metaUser], 10, 64)
	if err1 != nil || err2 != nil || guildID <= 0 || userID <= 0 || m[metaCharacter] == "" {
		return Ref{}, false
	}
	return Ref{GuildID: guildID, UserID: userID, CharacterKey: m[metaCharacter], Code: m[metaCode]}, true
}

// CheckoutRequest is POST /v1/guilds/{id}/support/checkout's body.
type CheckoutRequest struct {
	CharacterKey string `json:"character_key"`
	Boosts       int    `json:"boosts"`
	Code         string `json:"code,omitempty"`
}

// checkoutWindow folds repeated clicks inside it into one Checkout Session (Stripe's
// idempotency key).
const checkoutWindow = 10 * time.Minute

// Checkout starts a support Checkout Session for userID's character in guildID and answers its URL.
func (s *Service) Checkout(ctx context.Context, guildID, userID int64, req CheckoutRequest) (string, error) {
	if s.Gateway == nil || s.PriceID == "" {
		return "", ErrStripeOff
	}
	ref, err := s.checkoutRef(ctx, guildID, userID, req)
	if err != nil {
		return "", err
	}
	customer, err := s.customer(ctx, userID)
	if err != nil {
		return "", err
	}
	path, err := s.guildPath(ctx, guildID)
	if err != nil {
		return "", err
	}
	page := strings.TrimRight(s.PublicBaseURL, "/") + path
	return s.Gateway.CreateCheckout(ctx, CheckoutParams{
		CustomerID: customer, PriceID: s.PriceID, Boosts: req.Boosts, MaxBoosts: Settings.MaxBoosts,
		SuccessURL: page + "#support?thanks=1", CancelURL: page + "#support",
		Metadata: ref.metadata(),
		IdempotencyKey: fmt.Sprintf("fs-support-%d-%d-%s-%d-%s-%d", userID, guildID, ref.CharacterKey, req.Boosts,
			ref.Code, s.now().Unix()/int64(checkoutWindow.Seconds())),
	})
}

// checkoutRef checks a checkout request and answers the ref it pays for.
func (s *Service) checkoutRef(ctx context.Context, guildID, userID int64, req CheckoutRequest) (Ref, error) {
	fields := map[string]string{}
	if !ValidBoosts(req.Boosts) {
		fields["boosts"] = fmt.Sprintf("1 to %d", Settings.MaxBoosts)
	}
	if strings.TrimSpace(req.CharacterKey) == "" {
		fields["character_key"] = "required"
	}
	code := creators.NormalizeCode(req.Code)
	if code != "" && !creators.ValidCode(code) {
		fields["code"] = "not a creator code"
	}
	if len(fields) > 0 {
		return Ref{}, &FieldError{Fields: fields}
	}
	ok, err := s.Store.CharacterInGuild(ctx, guildID, userID, req.CharacterKey)
	if err != nil {
		return Ref{}, err
	}
	if !ok {
		return Ref{}, ErrNotMember
	}
	if _, live, err := s.Store.LiveRow(ctx, guildID, userID); err != nil {
		return Ref{}, err
	} else if live {
		return Ref{}, ErrAlreadySupporting
	}
	if code != "" {
		if s.Creators == nil {
			return Ref{}, ErrBadCode
		}
		ok, err := s.Creators.CodeIsLive(ctx, code)
		if err != nil {
			return Ref{}, err
		}
		if !ok {
			return Ref{}, ErrBadCode
		}
	}
	return Ref{GuildID: guildID, UserID: userID, CharacterKey: req.CharacterKey, Code: code}, nil
}

// customer is the account's Stripe Customer, made on first use.
func (s *Service) customer(ctx context.Context, userID int64) (string, error) {
	id, err := s.Store.Customer(ctx, userID)
	if err != nil || id != "" {
		return id, err
	}
	id, err = s.Gateway.CreateCustomer(ctx, userID)
	if err != nil {
		return "", err
	}
	if err := s.Store.SaveCustomer(ctx, userID, id); err != nil {
		return "", err
	}
	return s.Store.Customer(ctx, userID)
}

// guildPath is the guild page's site path (guilds.GuildPagePath's rule).
func (s *Service) guildPath(ctx context.Context, guildID int64) (string, error) {
	region, ruleset, name, err := s.Store.GuildPathFacts(ctx, guildID)
	if err != nil {
		return "", err
	}
	return "/guild/" + strings.ToLower(region) + "/" + strings.ToLower(ruleset) + "/" +
		url.PathEscape(character.Slug(name)), nil
}

// counted reports whether a status counts toward the level.
func counted(status string) bool { return status == StatusActive || status == StatusPastDue }

// ChangeBoosts sets the account's boosts for the guild (proration on, a pending cancel cleared).
func (s *Service) ChangeBoosts(ctx context.Context, guildID, userID int64, boosts int) (Row, error) {
	if !ValidBoosts(boosts) {
		return Row{}, &FieldError{Fields: map[string]string{"boosts": fmt.Sprintf("1 to %d", Settings.MaxBoosts)}}
	}
	row, err := s.countedRow(ctx, guildID, userID)
	if err != nil {
		return Row{}, err
	}
	sub, err := s.Gateway.SetQuantity(ctx, row.SubscriptionID, boosts)
	if err != nil {
		return Row{}, err
	}
	return s.Apply(ctx, sub, rowRef(row))
}

// Cancel stops the account's support of the guild renewing; it counts until the period ends.
func (s *Service) Cancel(ctx context.Context, guildID, userID int64) (Row, error) {
	row, err := s.countedRow(ctx, guildID, userID)
	if err != nil {
		return Row{}, err
	}
	sub, err := s.Gateway.CancelAtPeriodEnd(ctx, row.SubscriptionID)
	if err != nil {
		return Row{}, err
	}
	return s.Apply(ctx, sub, rowRef(row))
}

// countedRow is the account's counted support of the guild, with Stripe configured.
func (s *Service) countedRow(ctx context.Context, guildID, userID int64) (Row, error) {
	if s.Gateway == nil {
		return Row{}, ErrStripeOff
	}
	row, ok, err := s.Store.LiveRow(ctx, guildID, userID)
	if err != nil {
		return Row{}, err
	}
	if !ok || !counted(row.Status) {
		return Row{}, ErrNotSupporting
	}
	return row, nil
}

func rowRef(r Row) Ref {
	ref := Ref{GuildID: r.GuildID, UserID: r.UserID, CharacterKey: r.CharacterKey}
	if r.CreatorCode != nil {
		ref.Code = *r.CreatorCode
	}
	return ref
}

// Apply writes a subscription's state, recomputes the guild's level and brings the Supporter
// role in line. Every change (handlers, webhooks, the reconcile) goes through it.
func (s *Service) Apply(ctx context.Context, sub Subscription, ref Ref) (Row, error) {
	row, err := s.Store.Upsert(ctx, sub, ref)
	if err != nil {
		return Row{}, err
	}
	if err := s.Recompute(ctx, ref.GuildID); err != nil {
		return Row{}, err
	}
	s.SyncRoles(ctx, ref.GuildID)
	return row, nil
}

// Recompute writes the guild's level and logs guild.support_level_changed when it moves.
func (s *Service) Recompute(ctx context.Context, guildID int64) error {
	from, to, err := s.Store.Recompute(ctx, guildID)
	if err != nil {
		return err
	}
	if from != to {
		s.logger().Info("support", "event", "guild.support_level_changed", "guild_id", guildID, "from", from, "to", to)
	}
	return nil
}

// SetDiscordRole sets (or with "" clears) the guild's Supporter role; verified officers only.
func (s *Service) SetDiscordRole(ctx context.Context, guildID, userID int64, roleID string) error {
	if s.Standing == nil {
		return ErrNotOfficer
	}
	st, ok, err := s.Standing.GuildStanding(ctx, guildID, userID)
	if err != nil {
		return err
	}
	if !ok {
		return ErrNoGuild
	}
	if !st.Officer || st.Frozen {
		return ErrNotOfficer
	}
	roleID = strings.TrimSpace(roleID)
	if roleID != "" && !discordID(roleID) {
		return &FieldError{Fields: map[string]string{"role_id": "a Discord role id"}}
	}
	var role *string
	if roleID != "" {
		role = &roleID
	}
	if err := s.Store.SetDiscordRole(ctx, guildID, role); err != nil {
		return err
	}
	if role != nil {
		s.setRoleIcon(ctx, guildID, *role)
	}
	s.SyncRoles(ctx, guildID)
	return nil
}

// setRoleIcon gives a newly set Supporter role the red wax seal as its icon. A cosmetic perk
// never fails the change it rides on: a refusal (no bot, a server under boost level 2, a role
// above the bot) is logged and the role works without it.
func (s *Service) setRoleIcon(ctx context.Context, guildID int64, roleID string) {
	if s.Roles == nil {
		return
	}
	word, err := s.Roles.SetGuildRoleIcon(ctx, guildID, roleID)
	if err != nil || word != guilds.OutcomeGranted {
		s.logger().Warn("support", "op", "role_icon", "guild_id", guildID, "outcome", word, "err", err)
	}
}

// discordID reports whether s is a Discord snowflake: 17 to 20 digits.
func discordID(s string) bool {
	if len(s) < 17 || len(s) > 20 {
		return false
	}
	for _, r := range s {
		if r < '0' || r > '9' {
			return false
		}
	}
	return true
}

// ErrStripeOff is support without a Stripe key or price.
var ErrStripeOff = errors.New("support: stripe is not configured")

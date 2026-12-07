-- Guild support (docs/superpowers/plans/2026-12-06-guild-support.md, task 1): one Stripe
-- subscription per account per guild, quantity = boosts, tied to the character in the guild
-- that supports it. Rows are written only from Stripe's own state (webhooks and the daily
-- reconcile); the guild's counted boosts and level are cached on guilds.
create table guild_supports (
  id                     bigserial primary key,
  guild_id               bigint not null references guilds (id) on delete cascade,
  user_id                bigint not null references users (id) on delete cascade,
  -- characters.key; no foreign key, so the row outlives a character that leaves or is re-keyed
  -- until the paid period ends.
  character_key          text not null,
  boosts                 smallint not null check (boosts between 1 and 10),
  status                 text not null,
  stripe_subscription_id text not null unique,
  stripe_customer_id     text not null,
  current_period_end     timestamptz,
  cancel_at_period_end   boolean not null default false,
  creator_code           text,
  -- Whether the guild's Discord Supporter role is currently granted for this row.
  discord_role_granted   boolean not null default false,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);
-- One live support per account per guild: a second checkout is refused, never a duplicate.
create unique index guild_supports_live_idx on guild_supports (guild_id, user_id)
  where status in ('active', 'past_due', 'incomplete');
create index guild_supports_guild_idx on guild_supports (guild_id);
create index guild_supports_character_idx on guild_supports (character_key);
create index guild_supports_user_idx on guild_supports (user_id);

alter table guilds add column support_boosts int not null default 0;
alter table guilds add column support_level smallint not null default 0;
alter table guilds add column support_level_override smallint
  check (support_level_override between 1 and 3);
alter table guilds add column supporter_discord_role_id text;

-- The support endpoint's idempotency log: every event id seen, and when it was handled.
create table support_webhook_events (
  id           text primary key,
  type         text not null,
  received_at  timestamptz not null default now(),
  processed_at timestamptz
);

-- Caffeine (guild 4) is comped at level III (owner 2026-12-06).
update guilds set support_level_override = 3, support_level = 3 where id = 4;

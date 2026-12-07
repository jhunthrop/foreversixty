-- Looking for guild (docs/superpowers/plans/2026-12-06-looking-for-guild.md): a player's opt-in
-- listing per character, the officers' invites to apply, the Recruitment Radar's sends and the
-- weekly match emails. Characters are keyed by characters.key, the key every route names them by.
-- A listing exists only while its owner keeps it on; switching it off deletes the row.
create table lfg_listings (
  character_key text primary key references characters (key) on update cascade on delete cascade,
  user_id       bigint not null references users (id) on delete cascade,
  role          text not null check (role in ('tank', 'healer', 'damage')),
  spec          text check (spec ~ '^[a-z]+(-[a-z]+)+$'),
  -- Up to 7 {day 0-6 (0 = Sunday), start "HH:MM", end "HH:MM"} windows in timezone.
  availability  jsonb not null default '[]'
    check (jsonb_typeof(availability) = 'array' and jsonb_array_length(availability) <= 7),
  timezone      text not null default 'UTC',
  note          text not null default '' check (char_length(note) <= 300),
  language      text not null default 'en' check (language ~ '^[a-z]{2}$'),
  play_style    text check (play_style in ('casual', 'semi_hardcore', 'hardcore')),
  email_matches boolean not null default false,
  updated_at    timestamptz not null default now(),
  expires_at    timestamptz not null
);
create index lfg_listings_live_idx on lfg_listings (updated_at desc, expires_at);
create index lfg_listings_user_idx on lfg_listings (user_id);

-- One row per invite an officer sent: one per character per guild per 30 days, 20 a day a guild.
create table lfg_invites (
  guild_id      bigint not null references guilds (id) on delete cascade,
  character_key text not null references characters (key) on update cascade on delete cascade,
  sent_at       timestamptz not null default now(),
  sent_by       bigint references users (id) on delete set null,
  primary key (guild_id, character_key, sent_at)
);
create index lfg_invites_guild_day_idx on lfg_invites (guild_id, sent_at desc);

-- The Recruitment Radar's sends: the row is claimed before the post, so a second run the same
-- day (a Scheduler retry) posts nothing twice, and the 30-day repeat rule reads it.
create table radar_sent (
  guild_id      bigint not null references guilds (id) on delete cascade,
  character_key text not null references characters (key) on update cascade on delete cascade,
  sent_on       date not null,
  primary key (guild_id, character_key, sent_on)
);
create index radar_sent_day_idx on radar_sent (guild_id, sent_on);

-- The weekly match email per account: the one-click unsubscribe token and the last send.
create table lfg_mail (
  user_id bigint primary key references users (id) on delete cascade,
  token   text not null unique,
  sent_at timestamptz
);

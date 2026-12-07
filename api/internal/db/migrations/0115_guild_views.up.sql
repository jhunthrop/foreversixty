-- Guild views (docs/superpowers/plans/2026-12-06-guild-analytics-and-previews.md, task 1): one
-- row per guild, day, source and viewer. viewer is sha256(day salt || account id, or IP and user
-- agent) in hex; the salt lives apart from the rows, one per UTC day, and the daily job deletes
-- every salt older than today, so yesterday's hashes can no longer be recomputed. Raw IPs are
-- never stored. class and spec are the signed-in viewer's character (class slug, specs.json key).
create table guild_views (
  guild_id bigint not null references guilds (id) on delete cascade,
  day      date not null,
  source   text not null check (source in ('page', 'card')),
  viewer   text not null,
  class    text,
  spec     text,
  primary key (guild_id, day, source, viewer)
);
-- The daily purge drops rows older than 400 days.
create index guild_views_day_idx on guild_views (day);

create table guild_view_salts (
  day  date primary key,
  salt bytea not null
);

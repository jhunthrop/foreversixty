-- Recruiting details (docs/superpowers/plans/2026-12-06-recruiting-guilds.md, task 1): play
-- style, loot rules, language and structured raid days and hours on the recruiting card. The
-- schedule is up to 7 {day 0-6 (0 = Sunday), start "HH:MM", end "HH:MM"} slots in the guild's
-- raid_timezone; an end before its start runs past midnight. recruit_nights stays as the
-- officers' display words.
alter table guilds add column recruit_play_style text
  check (recruit_play_style in ('casual', 'semi_hardcore', 'hardcore'));
alter table guilds add column recruit_loot text
  check (recruit_loot in ('loot_council', 'dkp', 'epgp', 'soft_reserve', 'gdkp', 'master_loot'));
alter table guilds add column recruit_language text not null default 'en'
  check (recruit_language ~ '^[a-z]{2}$');
alter table guilds add column recruit_schedule jsonb not null default '[]'
  check (jsonb_typeof(recruit_schedule) = 'array' and jsonb_array_length(recruit_schedule) <= 7);

-- The directory lists open guilds by level, then recency.
create index guilds_recruit_open_idx on guilds (support_level desc, recruit_updated_at desc)
  where recruit_open;

-- GDKP leaves the recruiting card's loot rules (persona gate 2026-12-06, wow-player M5): Blizzard
-- bans GDKP runs in Classic, so the directory never advertises one. A card that chose it reads as
-- no loot rule set until its officers pick another.
update guilds set recruit_loot = null where recruit_loot = 'gdkp';
alter table guilds drop constraint if exists guilds_recruit_loot_check;
alter table guilds add constraint guilds_recruit_loot_check
  check (recruit_loot in ('loot_council', 'dkp', 'epgp', 'soft_reserve', 'master_loot'));

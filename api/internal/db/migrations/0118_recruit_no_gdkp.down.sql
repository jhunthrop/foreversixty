alter table guilds drop constraint if exists guilds_recruit_loot_check;
alter table guilds add constraint guilds_recruit_loot_check
  check (recruit_loot in ('loot_council', 'dkp', 'epgp', 'soft_reserve', 'gdkp', 'master_loot'));

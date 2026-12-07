drop index if exists guilds_recruit_open_idx;
alter table guilds drop column if exists recruit_schedule;
alter table guilds drop column if exists recruit_language;
alter table guilds drop column if exists recruit_loot;
alter table guilds drop column if exists recruit_play_style;

drop table if exists support_webhook_events;
alter table guilds drop column if exists supporter_discord_role_id;
alter table guilds drop column if exists support_level_override;
alter table guilds drop column if exists support_level;
alter table guilds drop column if exists support_boosts;
drop table if exists guild_supports;

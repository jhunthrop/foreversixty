alter table guild_applications
  drop column if exists discord_thread_id,
  drop column if exists discord_message_id,
  drop column if exists discord_channel_id;
drop table if exists guild_application_messages;

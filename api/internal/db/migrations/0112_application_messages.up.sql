-- Application message threads (docs/superpowers/plans/2026-12-06-applications-and-signups.md
-- Task 1): the applicant and the guild's verified officers talk on each application. Plain text,
-- at most 1000 characters. discord_message_id is the message's copy in the recruiting channel's
-- thread, null until the bot mirrored it (or when the guild has no recruiting channel).
create table if not exists guild_application_messages (
  id                 bigserial primary key,
  application_id     bigint not null references guild_applications (id) on delete cascade,
  author_user_id     bigint not null references users (id) on delete cascade,
  author_role        text not null check (author_role in ('applicant', 'officer')),
  body               text not null check (char_length(body) between 1 and 1000),
  discord_message_id text,
  created_at         timestamptz not null default now()
);
create index if not exists guild_application_messages_app_idx
  on guild_application_messages (application_id, created_at, id);

-- Where the application's recruiting post is in Discord, and the thread the bot started from it
-- on the first message; null without a post or before the first message.
alter table guild_applications
  add column if not exists discord_channel_id text,
  add column if not exists discord_message_id text,
  add column if not exists discord_thread_id text;

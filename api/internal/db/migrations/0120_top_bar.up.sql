-- The top bar (design/specs/2026-12-07-top-bar.md section 9).
-- An Activity row's web page (web_link, a site path the web opens; null when the row's only
-- page is in the apps, and on rows written before it, which read it from link) and its
-- event's data (raid_id, starts_at, the names' classes), so the web folds a raid's rows and
-- writes times in the viewer's zone. Null on rows written before.
alter table user_activity
  add column web_link text,
  add column data     jsonb check (data is null or jsonb_typeof(data) = 'object');

-- The bar's unread counts per group.
create index user_activity_unread_kind_idx on user_activity (user_id, kind) where read_at is null;

-- How far each account has read each application thread: the inbox's per-thread unread count
-- is the other side's messages after last_read_message_id. Written by
-- POST /v1/me/inbox/{thread}/read and whenever the thread's messages are read.
create table application_thread_reads (
  user_id              bigint not null references users (id) on delete cascade,
  application_id       bigint not null references guild_applications (id) on delete cascade,
  last_read_message_id bigint not null default 0,
  read_at              timestamptz not null default now(),
  primary key (user_id, application_id)
);

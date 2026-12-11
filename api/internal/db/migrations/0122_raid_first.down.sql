-- Recreates the dropped tables and column empty (0004 with 0012 and 0015, 0005, 0037). The
-- go-link rewrite is not undone: the old targets 301 to the same pages.
create table if not exists builds (
  id            text primary key,
  class_id      smallint not null,
  race_id       smallint not null,
  tree_version  text not null,
  point_order   integer[] not null,
  gear          jsonb not null default '{}',
  title         text,
  created_at    timestamptz not null default now(),
  views         bigint not null default 0,
  user_id       bigint references users(id) on delete set null
);
create index if not exists builds_user_idx on builds (user_id, created_at desc);

create table if not exists addon_inbox (
  id            bigserial primary key,
  user_id       bigint not null references users (id) on delete cascade,
  character_key text not null default '',
  build_id      text not null,
  created_at    timestamptz not null default now(),
  unique (user_id, character_key, build_id)
);

alter table rating_scores add column if not exists adherence numeric;

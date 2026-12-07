-- Guild header image and tag (docs/superpowers/plans/2026-12-06-guild-support.md Task 6), level I
-- perks: officers upload a 1600 x 400 header (stored in R2 like the crest) and set a 2 to 5
-- character tag. Both are kept whatever the level; readers show them from level I.
alter table guilds add column header_key text;
alter table guilds add column header_updated_at timestamptz;
alter table guilds add column tag text check (tag ~ '^[A-Za-z0-9]{2,5}$');

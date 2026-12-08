-- A character's playstyle (design/specs/2026-12-07-survival-playstyles.md section 9.4): a
-- variant of its one spec key (`melee`, `weave`), the player's stored choice. Null means
-- not chosen: GET /v1/me resolves it from the talents, else the spec's default. The id is
-- validated against data/curated/specs.json's styles by PATCH /v1/characters/{region}/
-- {ruleset}/{name}; the check keeps the column to one lowercase word.
alter table characters
  add column playstyle text check (playstyle is null or playstyle ~ '^[a-z]+$');

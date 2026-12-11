drop index if exists reports_source_code_idx;
alter table reports
  drop constraint if exists reports_source_pair,
  drop column if exists source_code,
  drop column if exists source;

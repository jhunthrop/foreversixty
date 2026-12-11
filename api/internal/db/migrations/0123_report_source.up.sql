-- Reports imported from Warcraft Logs (api/internal/wclimport): the site's log pages are seeded
-- with real Forever raid nights read from forever.warcraftlogs.com and parsed by the same engine
-- an upload runs. source names the site a report came from and source_code its report code there,
-- so the report page can say where it came from and link back, and the import never takes the
-- same report twice. An uploaded report has neither. Imported reports have no owner.
alter table reports
  add column if not exists source text check (source in ('wcl')),
  add column if not exists source_code text,
  add constraint reports_source_pair check ((source is null) = (source_code is null));
create unique index if not exists reports_source_code_idx on reports (source, source_code)
  where source is not null;

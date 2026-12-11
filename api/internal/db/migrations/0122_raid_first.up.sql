-- Raid first (docs/superpowers/specs/2026-12-10-raid-first-design.md, rulings 5 and 7): saved
-- and shared builds, the build half of the addon inbox and rotation adherence are gone. A hard
-- cut with no users yet, so nothing is exported or archived. The go-links that pointed at the
-- removed guides and planner are rewritten to the raid page each one's 301 lands on. The
-- band.entered notification is retired with the leveling bands: its switches and inbox rows go.
drop table if exists addon_inbox;
drop table if exists builds;
alter table rating_scores drop column if exists adherence;
update go_links set target = '/bis/' || substring(target from '^/guides/([^/]+/[^/]+)/?$')
  where target ~ '^/guides/[^/]+/[^/]+/?$';
update go_links set target = '/bis' where target ~ '^/guides(/[^/]+)?/?$';
update go_links set target = '/sim' where target ~ '^/planner';
delete from notification_prefs where kind = 'band.entered';
delete from user_activity where kind = 'band.entered';

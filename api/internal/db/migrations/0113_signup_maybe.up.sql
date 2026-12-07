-- Maybe sign-ups (docs/superpowers/plans/2026-12-06-applications-and-signups.md Task 4): a fifth
-- answer between Bench and Out. It counts toward no confirmed total and gets the day-before
-- reminder. The attendance row's signed keeps the answer as it stood.
alter table guild_raid_signups drop constraint if exists guild_raid_signups_state_check;
alter table guild_raid_signups add constraint guild_raid_signups_state_check
  check (state in ('in', 'late', 'bench', 'maybe', 'out'));
alter table guild_raid_attendance drop constraint if exists guild_raid_attendance_signed_check;
alter table guild_raid_attendance add constraint guild_raid_attendance_signed_check
  check (signed in ('in', 'late', 'bench', 'maybe', 'out'));

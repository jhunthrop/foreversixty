update guild_raid_signups set state = 'out', late_minutes = null where state = 'maybe';
update guild_raid_attendance set signed = 'out' where signed = 'maybe';
alter table guild_raid_signups drop constraint if exists guild_raid_signups_state_check;
alter table guild_raid_signups add constraint guild_raid_signups_state_check
  check (state in ('in', 'late', 'bench', 'out'));
alter table guild_raid_attendance drop constraint if exists guild_raid_attendance_signed_check;
alter table guild_raid_attendance add constraint guild_raid_attendance_signed_check
  check (signed in ('in', 'late', 'bench', 'out'));

-- An event kind may carry more than one dot: application.message.officer (the applicant's message,
-- to the guild's officers) failed both checks, so officers' copies never reached the activity
-- inbox and its switch could not be saved. Kinds are dot-separated lowercase words.
alter table user_activity drop constraint if exists user_activity_kind_check;
alter table user_activity add constraint user_activity_kind_check
  check (kind ~ '^[a-z]+(\.[a-z_]+)+$');
alter table notification_prefs drop constraint if exists notification_prefs_kind_check;
alter table notification_prefs add constraint notification_prefs_kind_check
  check (kind ~ '^[a-z]+(\.[a-z_]+)+$');

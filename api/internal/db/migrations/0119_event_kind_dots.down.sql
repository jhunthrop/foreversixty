delete from user_activity where kind !~ '^[a-z]+\.[a-z_]+$';
delete from notification_prefs where kind !~ '^[a-z]+\.[a-z_]+$';
alter table user_activity drop constraint if exists user_activity_kind_check;
alter table user_activity add constraint user_activity_kind_check check (kind ~ '^[a-z]+\.[a-z_]+$');
alter table notification_prefs drop constraint if exists notification_prefs_kind_check;
alter table notification_prefs add constraint notification_prefs_kind_check check (kind ~ '^[a-z]+\.[a-z_]+$');

drop table if exists application_thread_reads;
drop index if exists user_activity_unread_kind_idx;
alter table user_activity drop column if exists data, drop column if exists web_link;

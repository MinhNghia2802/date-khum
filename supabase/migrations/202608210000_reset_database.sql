-- DESTRUCTIVE: xóa toàn bộ dữ liệu Date khum? để dựng schema từ đầu.
-- Chỉ chạy file này trên đúng project Supabase đã được xác nhận.
begin;

-- Gỡ trigger public khỏi Auth trước khi xóa schema.
drop trigger if exists on_auth_user_created on auth.users;

-- Storage không cho phép xóa trực tiếp bằng SQL.
-- Chạy `npm run db:reset-storage` trước file này để xóa file/bucket qua Storage API.

-- Xóa schema ứng dụng, bao gồm table, type, function, trigger và policy.
-- Phải drop schema trước khi xóa Auth vì dates.creator_id dùng ON DELETE RESTRICT.
drop schema if exists public cascade;

-- Sau khi các foreign key của ứng dụng đã bị gỡ, có thể xóa Auth users an toàn.
delete from auth.users;

-- Xóa lịch sử migration cũ để chuỗi mới được ghi nhận lại từ đầu.
delete from supabase_migrations.schema_migrations;

create schema public;

grant usage on schema public to postgres, anon, authenticated, service_role;
grant all on schema public to postgres, service_role;
alter default privileges in schema public grant all on tables to postgres, service_role;
alter default privileges in schema public grant all on sequences to postgres, service_role;
alter default privileges in schema public grant all on functions to postgres, service_role;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to authenticated;

commit;
notify pgrst, 'reload schema';

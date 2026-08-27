-- Cho client nhận đủ trạng thái cũ/mới và tự làm mới giao diện khi vòng đời cuộc hẹn đổi.
alter table public.dates replica identity full;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'dates'
  ) then
    alter publication supabase_realtime add table public.dates;
  end if;
end;
$$;

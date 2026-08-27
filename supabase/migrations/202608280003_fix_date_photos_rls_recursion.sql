create or replace function public.can_access_date_album(target_date_id uuid, require_completed boolean default false)
returns boolean
language sql
stable
security definer
set search_path = public
set row_security = off
as $$
  select exists (
    select 1
    from public.date_participants participant
    join public.dates date_item on date_item.id = participant.date_id
    where participant.date_id = target_date_id
      and participant.profile_id = auth.uid()
      and participant.response <> 'declined'
      and (not require_completed or date_item.status = 'completed')
  );
$$;

revoke all on function public.can_access_date_album(uuid, boolean) from public;
grant execute on function public.can_access_date_album(uuid, boolean) to authenticated;

-- Xóa mọi policy cũ trên bảng album vì chỉ một policy đệ quy còn sót lại
-- cũng khiến PostgreSQL dừng toàn bộ truy vấn trước khi xét policy mới.
do $$
declare policy_item record;
begin
  for policy_item in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'date_photos'
  loop
    execute format('drop policy if exists %I on public.date_photos', policy_item.policyname);
  end loop;
end;
$$;

drop policy if exists "Thành viên xem album" on public.date_photos;
drop policy if exists "Thành viên tải ảnh" on public.date_photos;
drop policy if exists "Thành viên tải ảnh sau khi hoàn thành" on public.date_photos;
drop policy if exists "Người tải xóa ảnh" on public.date_photos;

create policy "Thành viên xem album không đệ quy"
on public.date_photos for select to authenticated
using (public.can_access_date_album(date_id, false));

create policy "Thành viên tải album sau hoàn thành không đệ quy"
on public.date_photos for insert to authenticated
with check (uploader_id = auth.uid() and public.can_access_date_album(date_id, true));

create policy "Người tải xóa ảnh của mình không đệ quy"
on public.date_photos for delete to authenticated
using (uploader_id = auth.uid() and public.can_access_date_album(date_id, false));

drop policy if exists "Thành viên đọc album" on storage.objects;
drop policy if exists "Thành viên tải album" on storage.objects;
drop policy if exists "Thành viên tải album sau khi hoàn thành" on storage.objects;
drop policy if exists "Chủ ảnh xóa album" on storage.objects;

create policy "Thành viên đọc tệp album không đệ quy"
on storage.objects for select to authenticated
using (
  bucket_id = 'date-photos'
  and (storage.foldername(name))[2] is not null
  and public.can_access_date_album(((storage.foldername(name))[2])::uuid, false)
);

create policy "Thành viên tải tệp album sau hoàn thành không đệ quy"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'date-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
  and (storage.foldername(name))[2] is not null
  and public.can_access_date_album(((storage.foldername(name))[2])::uuid, true)
);

create policy "Chủ tệp xóa album không đệ quy"
on storage.objects for delete to authenticated
using (
  bucket_id = 'date-photos'
  and owner_id = auth.uid()::text
  and (storage.foldername(name))[2] is not null
  and public.can_access_date_album(((storage.foldername(name))[2])::uuid, false)
);

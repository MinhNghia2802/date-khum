alter table public.date_participants
  add column if not exists last_read_at timestamptz not null default now();

-- Policy hiện có vẫn cần cho luồng phản hồi lời mời. Policy riêng này mô tả rõ
-- quyền cập nhật mốc đọc của chính người dùng và không mở quyền cho người khác.
drop policy if exists "Thành viên tự cập nhật mốc đọc chat" on public.date_participants;
create policy "Thành viên tự cập nhật mốc đọc chat"
on public.date_participants
for update
to authenticated
using (profile_id = auth.uid())
with check (profile_id = auth.uid());

create or replace function public.mark_chat_as_read(target_date_id uuid)
returns timestamptz
language sql
volatile
security invoker
set search_path = public
as $$
  update public.date_participants
  set last_read_at = now()
  where date_id = target_date_id
    and profile_id = auth.uid()
    and response <> 'declined'
  returning last_read_at;
$$;

create or replace function public.get_unread_chat_count(target_date_id uuid)
returns bigint
language sql
stable
security invoker
set search_path = public
as $$
  select count(*)
  from public.messages m
  join public.date_participants p
    on p.date_id = m.date_id
   and p.profile_id = auth.uid()
   and p.response <> 'declined'
  where m.date_id = target_date_id
    and m.created_at > p.last_read_at
    and m.sender_id <> auth.uid();
$$;

create or replace function public.get_my_unread_chat_counts()
returns table(date_id uuid, unread_count bigint)
language sql
stable
security invoker
set search_path = public
as $$
  select p.date_id, count(m.id)::bigint as unread_count
  from public.date_participants p
  left join public.messages m
    on m.date_id = p.date_id
   and m.created_at > p.last_read_at
   and m.sender_id <> auth.uid()
  where p.profile_id = auth.uid()
    and p.response <> 'declined'
  group by p.date_id;
$$;

revoke all on function public.mark_chat_as_read(uuid) from public;
revoke all on function public.get_unread_chat_count(uuid) from public;
revoke all on function public.get_my_unread_chat_counts() from public;
grant execute on function public.mark_chat_as_read(uuid) to authenticated;
grant execute on function public.get_unread_chat_count(uuid) to authenticated;
grant execute on function public.get_my_unread_chat_counts() to authenticated;

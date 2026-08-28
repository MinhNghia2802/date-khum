-- Cho phép gửi lại lời mời sau khi lời mời trước đó đã bị từ chối.
-- Tái sử dụng bản ghi cũ để không xung đột unique index của cặp tài khoản.

create or replace function public.send_friend_request(target_profile_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  actor_id uuid := auth.uid();
  relation public.friendships%rowtype;
  relation_id uuid;
  actor_name text;
begin
  if actor_id is null then
    raise exception 'Bạn cần đăng nhập.' using errcode = 'insufficient_privilege';
  end if;
  if target_profile_id = actor_id then
    raise exception 'Bạn không thể tự gửi lời mời kết bạn cho chính mình.' using errcode = 'check_violation';
  end if;
  if not exists (select 1 from public.profiles where id = target_profile_id) then
    raise exception 'Không tìm thấy tài khoản này.' using errcode = 'no_data_found';
  end if;

  select * into relation
  from public.friendships
  where (requester_id = actor_id and addressee_id = target_profile_id)
     or (requester_id = target_profile_id and addressee_id = actor_id)
  for update;

  if relation.id is null then
    insert into public.friendships(requester_id, addressee_id, status)
    values(actor_id, target_profile_id, 'pending')
    returning id into relation_id;
    return relation_id;
  end if;

  if relation.status = 'accepted' then
    raise exception 'Hai bạn đã là bạn bè.' using errcode = 'check_violation';
  end if;
  if relation.status = 'pending' then
    raise exception 'Lời mời kết bạn đang chờ phản hồi.' using errcode = 'check_violation';
  end if;

  update public.friendships
  set requester_id = actor_id,
      addressee_id = target_profile_id,
      status = 'pending',
      created_at = now(),
      responded_at = null
  where id = relation.id;

  select full_name into actor_name from public.profiles where id = actor_id;
  insert into public.notifications(recipient_id, actor_id, kind, title, body, entity_id)
  values(
    target_profile_id,
    actor_id,
    'friend_request',
    coalesce(actor_name, 'Một người bạn') || ' muốn kết bạn',
    'Mở trang Bạn bè để phản hồi lời mời.',
    relation.id
  );

  return relation.id;
end;
$$;

revoke all on function public.send_friend_request(uuid) from public;
grant execute on function public.send_friend_request(uuid) to authenticated;

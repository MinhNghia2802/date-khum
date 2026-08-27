create table public.direct_conversations (
  id uuid primary key default gen_random_uuid(),
  user_low_id uuid not null references public.profiles(id) on delete cascade,
  user_high_id uuid not null references public.profiles(id) on delete cascade,
  last_read_low_at timestamptz not null default now(),
  last_read_high_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_low_id, user_high_id),
  check (user_low_id < user_high_id)
);

create table public.direct_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.direct_conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  content text,
  image_url text,
  created_at timestamptz not null default now(),
  check (sender_id <> receiver_id),
  check (content is null or char_length(btrim(content)) between 1 and 1000),
  check (image_url is null or char_length(image_url) between 1 and 500),
  check (content is not null or image_url is not null)
);

create index direct_conversations_low_updated_idx on public.direct_conversations(user_low_id, updated_at desc);
create index direct_conversations_high_updated_idx on public.direct_conversations(user_high_id, updated_at desc);
create index direct_messages_conversation_created_idx on public.direct_messages(conversation_id, created_at);
create index direct_messages_receiver_created_idx on public.direct_messages(receiver_id, created_at desc);

create or replace function public.is_direct_conversation_member(target_conversation_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists(
    select 1 from public.direct_conversations
    where id = target_conversation_id and auth.uid() in (user_low_id, user_high_id)
  );
$$;

create or replace function public.validate_direct_message()
returns trigger language plpgsql security definer set search_path = public as $$
declare low_id uuid; high_id uuid;
begin
  select user_low_id, user_high_id into low_id, high_id
  from public.direct_conversations where id = new.conversation_id;
  if low_id is null or new.sender_id not in (low_id, high_id) or new.receiver_id not in (low_id, high_id)
    or new.sender_id = new.receiver_id then
    raise exception 'Người gửi hoặc người nhận không thuộc cuộc trò chuyện.' using errcode = 'insufficient_privilege';
  end if;
  if not public.are_friends(new.sender_id, new.receiver_id) then
    raise exception 'Hai bạn cần kết bạn để tiếp tục trò chuyện.' using errcode = 'insufficient_privilege';
  end if;
  new.content := nullif(btrim(new.content), '');
  if new.content is null and new.image_url is null then
    raise exception 'Tin nhắn phải có nội dung hoặc hình ảnh.' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger validate_direct_message_before_insert before insert on public.direct_messages
for each row execute function public.validate_direct_message();

create or replace function public.touch_direct_conversation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.direct_conversations set updated_at = new.created_at where id = new.conversation_id;
  return new;
end;
$$;

create trigger touch_direct_conversation_after_message after insert on public.direct_messages
for each row execute function public.touch_direct_conversation();

alter table public.direct_conversations enable row level security;
alter table public.direct_messages enable row level security;

create policy "Hai bên xem hội thoại trực tiếp" on public.direct_conversations for select to authenticated
using (auth.uid() in (user_low_id, user_high_id));
create policy "Bạn bè tạo hội thoại trực tiếp" on public.direct_conversations for insert to authenticated
with check (auth.uid() in (user_low_id, user_high_id) and user_low_id < user_high_id and public.are_friends(user_low_id, user_high_id));
create policy "Hai bên xem lịch sử tin nhắn trực tiếp" on public.direct_messages for select to authenticated
using (public.is_direct_conversation_member(conversation_id) and auth.uid() in (sender_id, receiver_id));
create policy "Bạn bè gửi tin nhắn trực tiếp" on public.direct_messages for insert to authenticated
with check (sender_id = auth.uid() and receiver_id <> auth.uid() and public.is_direct_conversation_member(conversation_id) and public.are_friends(sender_id, receiver_id));

create or replace function public.get_or_create_direct_conversation(target_friend_id uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare low_id uuid; high_id uuid; conversation_id uuid;
begin
  if auth.uid() is null or target_friend_id = auth.uid() or not public.are_friends(auth.uid(), target_friend_id) then
    raise exception 'Chỉ bạn bè mới có thể bắt đầu trò chuyện.' using errcode = 'insufficient_privilege';
  end if;
  low_id := least(auth.uid(), target_friend_id); high_id := greatest(auth.uid(), target_friend_id);
  insert into public.direct_conversations(user_low_id, user_high_id)
  values(low_id, high_id) on conflict(user_low_id, user_high_id) do nothing;
  select id into conversation_id from public.direct_conversations where user_low_id = low_id and user_high_id = high_id;
  return conversation_id;
end;
$$;

create or replace function public.mark_direct_chat_as_read(target_friend_id uuid)
returns timestamptz language plpgsql volatile security definer set search_path = public as $$
declare read_at timestamptz := now();
begin
  update public.direct_conversations set
    last_read_low_at = case when user_low_id = auth.uid() then read_at else last_read_low_at end,
    last_read_high_at = case when user_high_id = auth.uid() then read_at else last_read_high_at end
  where auth.uid() in (user_low_id, user_high_id)
    and target_friend_id in (user_low_id, user_high_id)
    and target_friend_id <> auth.uid();
  return read_at;
end;
$$;

create or replace function public.get_direct_unread_counts()
returns table(friend_id uuid, conversation_id uuid, unread_count bigint, total_unread bigint)
language sql stable security definer set search_path = public as $$
  with counts as (
    select case when c.user_low_id = auth.uid() then c.user_high_id else c.user_low_id end friend_id,
      c.id conversation_id,
      count(m.id) filter(where m.receiver_id = auth.uid() and m.created_at > case when c.user_low_id = auth.uid() then c.last_read_low_at else c.last_read_high_at end)::bigint unread_count
    from public.direct_conversations c
    left join public.direct_messages m on m.conversation_id = c.id
    where auth.uid() in (c.user_low_id, c.user_high_id)
    group by c.id
  )
  select friend_id, conversation_id, unread_count, sum(unread_count) over()::bigint from counts;
$$;

create or replace function public.get_direct_conversation_list()
returns table(conversation_id uuid, friend_id uuid, last_message text, last_image_url text, last_message_at timestamptz, unread_count bigint, total_unread bigint)
language sql stable security definer set search_path = public as $$
  with conversations as (
    select c.*, case when c.user_low_id = auth.uid() then c.user_high_id else c.user_low_id end friend_id,
      case when c.user_low_id = auth.uid() then c.last_read_low_at else c.last_read_high_at end read_at
    from public.direct_conversations c where auth.uid() in (c.user_low_id, c.user_high_id)
  ), rows as (
    select c.id conversation_id, c.friend_id, latest.content last_message, latest.image_url last_image_url,
      latest.created_at last_message_at,
      (select count(*) from public.direct_messages unread where unread.conversation_id = c.id and unread.receiver_id = auth.uid() and unread.created_at > c.read_at)::bigint unread_count
    from conversations c
    left join lateral (select content, image_url, created_at from public.direct_messages where conversation_id = c.id order by created_at desc limit 1) latest on true
  )
  select *, sum(unread_count) over()::bigint total_unread from rows order by last_message_at desc nulls last;
$$;

revoke all on function public.get_or_create_direct_conversation(uuid) from public;
revoke all on function public.mark_direct_chat_as_read(uuid) from public;
revoke all on function public.get_direct_unread_counts() from public;
revoke all on function public.get_direct_conversation_list() from public;
revoke all on function public.is_direct_conversation_member(uuid) from public;
grant execute on function public.get_or_create_direct_conversation(uuid) to authenticated;
grant execute on function public.mark_direct_chat_as_read(uuid) to authenticated;
grant execute on function public.get_direct_unread_counts() to authenticated;
grant execute on function public.get_direct_conversation_list() to authenticated;
grant execute on function public.is_direct_conversation_member(uuid) to authenticated;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values('chat-attachments', 'chat-attachments', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "Hai bên xem ảnh trò chuyện" on storage.objects for select to authenticated using (
  bucket_id = 'chat-attachments' and public.is_direct_conversation_member(((storage.foldername(name))[1])::uuid)
);
create policy "Bạn bè tải ảnh trò chuyện" on storage.objects for insert to authenticated with check (
  bucket_id = 'chat-attachments' and (storage.foldername(name))[2] = auth.uid()::text
  and public.is_direct_conversation_member(((storage.foldername(name))[1])::uuid)
  and exists(
    select 1 from public.direct_conversations c where c.id = ((storage.foldername(name))[1])::uuid
      and public.are_friends(c.user_low_id, c.user_high_id)
  )
);

alter publication supabase_realtime add table public.direct_messages;

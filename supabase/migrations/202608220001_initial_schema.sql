-- Date khum? - schema nền tảng, nghiệp vụ và RLS
create extension if not exists pgcrypto;

create type public.friendship_status as enum ('pending', 'accepted', 'declined');
create type public.date_status as enum ('pending', 'upcoming', 'awaiting_review', 'completed', 'cancelled');
create type public.participant_response as enum ('pending', 'accepted', 'declined');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  phone text not null unique,
  username text not null unique check (username ~ '^@[a-zA-Z0-9._]{3,}$'),
  full_name text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status public.friendship_status not null default 'pending',
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  check (requester_id <> addressee_id)
);
create unique index friendships_unique_pair on public.friendships (least(requester_id, addressee_id), greatest(requester_id, addressee_id));
create index friendships_requester_idx on public.friendships(requester_id, status);
create index friendships_addressee_idx on public.friendships(addressee_id, status);

create table public.friendship_scores (
  user_low_id uuid not null references public.profiles(id) on delete cascade,
  user_high_id uuid not null references public.profiles(id) on delete cascade,
  score integer not null default 0 check (score >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_low_id, user_high_id),
  check (user_low_id < user_high_id)
);

create table public.dates (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles(id) on delete restrict,
  title text not null check (char_length(title) between 1 and 80),
  description text check (char_length(description) <= 500),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status public.date_status not null default 'pending',
  cancellation_reason text check (cancellation_reason is null or char_length(cancellation_reason) between 1 and 300),
  dress_code text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at),
  check (cardinality(dress_code) <= 3),
  check (dress_code <@ array['Đen','Trắng','Đỏ','Xanh dương','Xanh lá','Vàng','Hồng','Cam','Tím','Nâu','Xám','Be','Navy']::text[])
);
create index dates_creator_idx on public.dates(creator_id, starts_at desc);

create table public.date_participants (
  date_id uuid not null references public.dates(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  response public.participant_response not null default 'pending',
  responded_at timestamptz,
  joined_at timestamptz not null default now(),
  primary key (date_id, profile_id)
);
create index date_participants_profile_idx on public.date_participants(profile_id, response);

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  date_id uuid not null references public.dates(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  location_name text,
  latitude double precision,
  longitude double precision,
  reference_url text,
  starts_at timestamptz,
  position integer not null default 0 check (position >= 0),
  created_at timestamptz not null default now(),
  check (reference_url is null or reference_url ~ '^https?://')
);
create index activities_date_idx on public.activities(date_id, position);

create table public.activity_votes (
  activity_id uuid not null references public.activities(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (activity_id, profile_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  date_id uuid not null references public.dates(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (char_length(btrim(content)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index messages_date_created_idx on public.messages(date_id, created_at);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  kind text not null,
  title text not null,
  body text,
  entity_id uuid,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_recipient_idx on public.notifications(recipient_id, created_at desc);

create table public.date_photos (
  id uuid primary key default gen_random_uuid(),
  date_id uuid not null references public.dates(id) on delete cascade,
  uploader_id uuid not null references public.profiles(id) on delete cascade,
  storage_path text not null unique,
  caption text check (char_length(caption) <= 300),
  created_at timestamptz not null default now()
);

create table public.receipts (
  id uuid primary key default gen_random_uuid(),
  date_id uuid not null references public.dates(id) on delete cascade,
  uploader_id uuid not null references public.profiles(id) on delete cascade,
  storage_path text,
  merchant_name text,
  subtotal bigint not null default 0 check (subtotal >= 0),
  tax bigint not null default 0 check (tax >= 0),
  service_fee bigint not null default 0 check (service_fee >= 0),
  discount bigint not null default 0 check (discount >= 0),
  total bigint not null default 0 check (total >= 0),
  ocr_confidence numeric(4,3) check (ocr_confidence between 0 and 1),
  raw_ocr jsonb,
  created_at timestamptz not null default now()
);

create table public.expense_items (
  id uuid primary key default gen_random_uuid(),
  receipt_id uuid not null references public.receipts(id) on delete cascade,
  name text not null,
  quantity numeric(10,2) not null default 1 check (quantity > 0),
  unit_price bigint not null check (unit_price >= 0),
  total bigint not null check (total >= 0),
  position integer not null default 0
);

create table public.expense_assignments (
  item_id uuid not null references public.expense_items(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  amount bigint not null check (amount >= 0),
  primary key (item_id, profile_id)
);

create table public.badges (
  id text primary key,
  name text not null,
  description text not null,
  threshold integer not null check (threshold > 0),
  icon text not null
);

create table public.profile_badges (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  badge_id text not null references public.badges(id) on delete cascade,
  awarded_at timestamptz not null default now(),
  primary key (profile_id, badge_id)
);

insert into public.badges(id, name, description, threshold, icon) values
  ('first-date', 'Kèo đầu tiên', 'Hoàn thành cuộc hẹn đầu tiên', 1, 'sparkles'),
  ('hardcore-friend', 'Cạ cứng', 'Đạt 10 điểm với một người bạn', 10, 'heart-handshake'),
  ('party-master', 'Thánh đi quẩy', 'Hoàn thành 5 cuộc hẹn', 5, 'crown')
on conflict do nothing;

-- Hàm dùng trong policy được để SECURITY DEFINER nhằm tránh RLS đệ quy.
create or replace function public.is_date_member(target_date_id uuid, target_profile_id uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.date_participants where date_id = target_date_id and profile_id = target_profile_id and response <> 'declined');
$$;

create or replace function public.is_date_creator(target_date_id uuid, target_profile_id uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.dates where id = target_date_id and creator_id = target_profile_id);
$$;

create or replace function public.are_friends(first_id uuid, second_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.friendships where status = 'accepted' and ((requester_id = first_id and addressee_id = second_id) or (requester_id = second_id and addressee_id = first_id)));
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare normalized_username text;
begin
  normalized_username := lower(coalesce(new.raw_user_meta_data->>'username', '@user_' || substr(new.id::text, 1, 8)));
  if left(normalized_username, 1) <> '@' then normalized_username := '@' || normalized_username; end if;
  insert into public.profiles(id, phone, username, full_name)
  values(new.id, coalesce(new.phone, ''), normalized_username, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.enforce_friend_limit()
returns trigger language plpgsql security definer set search_path = public as $$
declare requester_count int; addressee_count int;
begin
  select count(*) into requester_count from public.friendships where status = 'accepted' and (requester_id = new.requester_id or addressee_id = new.requester_id) and id <> new.id;
  select count(*) into addressee_count from public.friendships where status = 'accepted' and (requester_id = new.addressee_id or addressee_id = new.addressee_id) and id <> new.id;
  if requester_count >= 10 or addressee_count >= 10 then raise exception 'Mỗi tài khoản chỉ có tối đa 10 người bạn.' using errcode = 'check_violation'; end if;
  if tg_op = 'UPDATE' and old.status = 'declined' and new.status = 'accepted' then raise exception 'Không thể chấp nhận lại lời mời đã từ chối.' using errcode = 'check_violation'; end if;
  return new;
end;
$$;
create trigger friendships_limit before insert or update of status on public.friendships for each row when (new.status in ('pending', 'accepted')) execute function public.enforce_friend_limit();

create or replace function public.validate_date_participant()
returns trigger language plpgsql security definer set search_path = public as $$
declare owner_id uuid;
begin
  select creator_id into owner_id from public.dates where id = new.date_id;
  if new.profile_id <> owner_id and not public.are_friends(owner_id, new.profile_id) then raise exception 'Chỉ có thể mời người đã kết bạn.' using errcode = 'check_violation'; end if;
  if new.profile_id = owner_id then new.response := 'accepted'; new.responded_at := now(); end if;
  return new;
end;
$$;
create trigger date_participant_friend_check before insert on public.date_participants for each row execute function public.validate_date_participant();

create or replace function public.sync_date_confirmation()
returns trigger language plpgsql security definer set search_path = public as $$
declare accepted_count integer; invited_count integer; declined_count integer; start_time timestamptz;
begin
  select d.starts_at into start_time from public.dates d where d.id = new.date_id;
  select count(*) filter (where response = 'accepted'), count(*) filter (where profile_id <> d.creator_id), count(*) filter (where profile_id <> d.creator_id and response = 'declined')
    into accepted_count, invited_count, declined_count
    from public.date_participants p join public.dates d on d.id = p.date_id where p.date_id = new.date_id;
  if invited_count > 0 and declined_count = invited_count then
    update public.dates set status = 'cancelled', cancellation_reason = coalesce(cancellation_reason, 'Không còn người tham gia.'), updated_at = now() where id = new.date_id and status in ('pending','upcoming');
  elsif accepted_count >= 2 and now() < start_time then
    update public.dates set status = 'upcoming', updated_at = now() where id = new.date_id and status = 'pending';
  end if;
  return new;
end;
$$;
create trigger date_confirmation after insert or update of response on public.date_participants for each row execute function public.sync_date_confirmation();

create or replace function public.enforce_date_lifecycle()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.status = new.status then return new; end if;
  if new.status = 'cancelled' and (new.cancellation_reason is null or char_length(trim(new.cancellation_reason)) = 0 or char_length(new.cancellation_reason) > 300) then raise exception 'Lý do hủy bắt buộc, tối đa 300 ký tự.' using errcode = 'check_violation'; end if;
  if (old.status = 'pending' and new.status in ('upcoming','awaiting_review','cancelled'))
    or (old.status = 'upcoming' and new.status in ('awaiting_review','cancelled'))
    or (old.status = 'awaiting_review' and new.status in ('completed','cancelled')) then return new; end if;
  raise exception 'Chuyển trạng thái cuộc hẹn không hợp lệ: % -> %', old.status, new.status using errcode = 'check_violation';
end;
$$;
create trigger dates_lifecycle before update of status on public.dates for each row execute function public.enforce_date_lifecycle();

create or replace function public.refresh_date_status(target_date_id uuid)
returns public.date_status language plpgsql security definer set search_path = public as $$
declare current_status public.date_status; start_time timestamptz;
begin
  select status, starts_at into current_status, start_time from public.dates where id = target_date_id;
  if current_status in ('pending','upcoming') and now() >= start_time then update public.dates set status = 'awaiting_review', updated_at = now() where id = target_date_id returning status into current_status; end if;
  return current_status;
end;
$$;

create or replace function public.award_completed_date_points()
returns trigger language plpgsql security definer set search_path = public as $$
declare first_user uuid; second_user uuid;
begin
  if new.status = 'completed' and old.status <> 'completed' then
    for first_user, second_user in
      select p1.profile_id, p2.profile_id from public.date_participants p1 join public.date_participants p2 on p1.date_id = p2.date_id and p1.profile_id < p2.profile_id where p1.date_id = new.id and p1.response = 'accepted' and p2.response = 'accepted'
    loop
      insert into public.friendship_scores(user_low_id, user_high_id, score) values(first_user, second_user, 1)
      on conflict(user_low_id, user_high_id) do update set score = public.friendship_scores.score + 1, updated_at = now();
    end loop;
    insert into public.profile_badges(profile_id, badge_id)
      select profile_id, 'first-date' from public.date_participants where date_id = new.id and response = 'accepted' on conflict do nothing;
    insert into public.profile_badges(profile_id, badge_id)
      select p.profile_id, 'party-master' from public.date_participants p where p.date_id = new.id and p.response = 'accepted' and 5 <= (select count(*) from public.date_participants dp join public.dates d on d.id = dp.date_id where dp.profile_id = p.profile_id and dp.response = 'accepted' and d.status = 'completed') on conflict do nothing;
  end if;
  return new;
end;
$$;
create trigger date_completed_points after update of status on public.dates for each row execute function public.award_completed_date_points();

-- RLS
alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.friendship_scores enable row level security;
alter table public.dates enable row level security;
alter table public.date_participants enable row level security;
alter table public.activities enable row level security;
alter table public.activity_votes enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.date_photos enable row level security;
alter table public.receipts enable row level security;
alter table public.expense_items enable row level security;
alter table public.expense_assignments enable row level security;
alter table public.badges enable row level security;
alter table public.profile_badges enable row level security;

create policy "Người dùng đã đăng nhập xem hồ sơ" on public.profiles for select to authenticated using (true);
create policy "Chủ tài khoản sửa hồ sơ" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "Hai bên xem quan hệ bạn bè" on public.friendships for select to authenticated using (auth.uid() in (requester_id, addressee_id));
create policy "Người dùng gửi lời mời" on public.friendships for insert to authenticated with check (requester_id = auth.uid() and status = 'pending');
create policy "Người nhận phản hồi lời mời" on public.friendships for update to authenticated using (addressee_id = auth.uid() and status = 'pending') with check (addressee_id = auth.uid() and status in ('accepted','declined'));
create policy "Hai bên hủy kết bạn" on public.friendships for delete to authenticated using (auth.uid() in (requester_id, addressee_id));
create policy "Hai bên xem điểm gắn kết" on public.friendship_scores for select to authenticated using (auth.uid() in (user_low_id, user_high_id));

create policy "Thành viên xem cuộc hẹn" on public.dates for select to authenticated using (creator_id = auth.uid() or public.is_date_member(id));
create policy "Người dùng tạo cuộc hẹn" on public.dates for insert to authenticated with check (creator_id = auth.uid() and status = 'pending');
create policy "Người tạo cập nhật cuộc hẹn" on public.dates for update to authenticated using (creator_id = auth.uid()) with check (creator_id = auth.uid());

create policy "Thành viên xem danh sách tham gia" on public.date_participants for select to authenticated using (public.is_date_member(date_id) or public.is_date_creator(date_id));
create policy "Người tạo thêm thành viên" on public.date_participants for insert to authenticated with check (public.is_date_creator(date_id));
create policy "Thành viên tự phản hồi" on public.date_participants for update to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy "Người tạo bỏ thành viên" on public.date_participants for delete to authenticated using (public.is_date_creator(date_id) and profile_id <> auth.uid());

create policy "Thành viên xem hoạt động" on public.activities for select to authenticated using (public.is_date_member(date_id));
create policy "Người tạo quản lý hoạt động" on public.activities for all to authenticated using (public.is_date_creator(date_id)) with check (public.is_date_creator(date_id));
create policy "Thành viên xem bình chọn" on public.activity_votes for select to authenticated using (public.is_date_member((select date_id from public.activities where id = activity_id)));
create policy "Thành viên bình chọn" on public.activity_votes for insert to authenticated with check (profile_id = auth.uid() and public.is_date_member((select date_id from public.activities where id = activity_id)));
create policy "Thành viên bỏ phiếu" on public.activity_votes for delete to authenticated using (profile_id = auth.uid());

create policy "Thành viên đọc chat" on public.messages for select to authenticated using (public.is_date_member(date_id));
create policy "Thành viên gửi chat" on public.messages for insert to authenticated with check (sender_id = auth.uid() and public.is_date_member(date_id));
create policy "Người dùng xem thông báo" on public.notifications for select to authenticated using (recipient_id = auth.uid());
create policy "Người dùng đánh dấu thông báo" on public.notifications for update to authenticated using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());

create policy "Thành viên xem album" on public.date_photos for select to authenticated using (public.is_date_member(date_id));
create policy "Thành viên tải ảnh" on public.date_photos for insert to authenticated with check (uploader_id = auth.uid() and public.is_date_member(date_id));
create policy "Người tải xóa ảnh" on public.date_photos for delete to authenticated using (uploader_id = auth.uid());
create policy "Thành viên xem hóa đơn" on public.receipts for select to authenticated using (public.is_date_member(date_id));
create policy "Thành viên tạo hóa đơn" on public.receipts for insert to authenticated with check (uploader_id = auth.uid() and public.is_date_member(date_id));
create policy "Người tải quản lý hóa đơn" on public.receipts for update to authenticated using (uploader_id = auth.uid()) with check (uploader_id = auth.uid());
create policy "Người tải xóa hóa đơn" on public.receipts for delete to authenticated using (uploader_id = auth.uid());
create policy "Thành viên xem món" on public.expense_items for select to authenticated using (public.is_date_member((select date_id from public.receipts where id = receipt_id)));
create policy "Người tải quản lý món" on public.expense_items for all to authenticated using (auth.uid() = (select uploader_id from public.receipts where id = receipt_id)) with check (auth.uid() = (select uploader_id from public.receipts where id = receipt_id));
create policy "Thành viên xem phần chia" on public.expense_assignments for select to authenticated using (public.is_date_member((select r.date_id from public.expense_items i join public.receipts r on r.id = i.receipt_id where i.id = item_id)));
create policy "Người tải quản lý phần chia" on public.expense_assignments for all to authenticated using (auth.uid() = (select r.uploader_id from public.expense_items i join public.receipts r on r.id = i.receipt_id where i.id = item_id)) with check (auth.uid() = (select r.uploader_id from public.expense_items i join public.receipts r on r.id = i.receipt_id where i.id = item_id));
create policy "Mọi người xem huy hiệu" on public.badges for select to authenticated using (true);
create policy "Mọi người xem huy hiệu đã trao" on public.profile_badges for select to authenticated using (true);

-- Storage riêng tư. Đường dẫn chuẩn: <user_id>/<date_id>/<filename>
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types) values
  ('avatars', 'avatars', true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('receipts', 'receipts', false, 10485760, array['image/jpeg','image/png','image/webp']),
  ('date-photos', 'date-photos', false, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict(id) do nothing;

create policy "Người dùng tải avatar" on storage.objects for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Người dùng sửa avatar" on storage.objects for update to authenticated using (bucket_id = 'avatars' and owner_id = auth.uid()::text);
create policy "Người dùng xóa avatar" on storage.objects for delete to authenticated using (bucket_id = 'avatars' and owner_id = auth.uid()::text);
create policy "Thành viên đọc ảnh hóa đơn" on storage.objects for select to authenticated using (bucket_id = 'receipts' and public.is_date_member(((storage.foldername(name))[2])::uuid));
create policy "Thành viên tải ảnh hóa đơn" on storage.objects for insert to authenticated with check (bucket_id = 'receipts' and (storage.foldername(name))[1] = auth.uid()::text and public.is_date_member(((storage.foldername(name))[2])::uuid));
create policy "Chủ ảnh xóa hóa đơn" on storage.objects for delete to authenticated using (bucket_id = 'receipts' and owner_id = auth.uid()::text);
create policy "Thành viên đọc album" on storage.objects for select to authenticated using (bucket_id = 'date-photos' and public.is_date_member(((storage.foldername(name))[2])::uuid));
create policy "Thành viên tải album" on storage.objects for insert to authenticated with check (bucket_id = 'date-photos' and (storage.foldername(name))[1] = auth.uid()::text and public.is_date_member(((storage.foldername(name))[2])::uuid));
create policy "Chủ ảnh xóa album" on storage.objects for delete to authenticated using (bucket_id = 'date-photos' and owner_id = auth.uid()::text);

alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.notifications;

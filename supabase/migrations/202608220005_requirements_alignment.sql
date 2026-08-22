-- Đồng bộ các thay đổi nghiệp vụ mới nhất trong REQUIREMENTS.md.

-- Hệ thống bạn bè không còn giới hạn số lượng.
drop trigger if exists friendships_limit on public.friendships;
drop function if exists public.enforce_friend_limit();

-- Người trả hóa đơn độc lập với người tải ảnh lên.
alter table public.receipts add column if not exists payer_id uuid references public.profiles(id);
update public.receipts set payer_id = uploader_id where payer_id is null;
alter table public.receipts alter column payer_id set not null;

create or replace function public.validate_receipt_payer()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (
    select 1 from public.date_participants
    where date_id = new.date_id and profile_id = new.payer_id and response = 'accepted'
  ) then
    raise exception 'Người trả hóa đơn phải là thành viên đã xác nhận tham gia.' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
drop trigger if exists receipts_validate_payer on public.receipts;
create trigger receipts_validate_payer before insert or update of payer_id, date_id on public.receipts
for each row execute function public.validate_receipt_payer();

-- Quá giờ: đủ 2 người mới chờ đánh giá, thiếu người phải tự hủy với lý do chuẩn.
create or replace function public.refresh_date_status(target_date_id uuid)
returns public.date_status language plpgsql security definer set search_path = public as $$
declare
  current_status public.date_status;
  start_time timestamptz;
  accepted_count integer;
begin
  select d.status, d.starts_at,
    (select count(*) from public.date_participants p where p.date_id = d.id and p.response = 'accepted')
  into current_status, start_time, accepted_count
  from public.dates d where d.id = target_date_id for update;

  if current_status in ('pending', 'upcoming') and now() >= start_time then
    if accepted_count >= 2 then
      update public.dates set status = 'awaiting_review', updated_at = now()
      where id = target_date_id returning status into current_status;
    else
      update public.dates
      set status = 'cancelled', cancellation_reason = 'Cuộc hẹn tự động hủy vì không đủ 2 người xác nhận tham gia.', updated_at = now()
      where id = target_date_id returning status into current_status;
    end if;
  end if;
  return current_status;
end;
$$;

-- Chỉ cộng điểm cho các cặp vẫn có friendship accepted tại thời điểm hoàn thành.
create or replace function public.award_completed_date_points()
returns trigger language plpgsql security definer set search_path = public as $$
declare first_user uuid; second_user uuid;
begin
  if new.status = 'completed' and old.status <> 'completed' then
    for first_user, second_user in
      select p1.profile_id, p2.profile_id
      from public.date_participants p1
      join public.date_participants p2 on p1.date_id = p2.date_id and p1.profile_id < p2.profile_id
      where p1.date_id = new.id and p1.response = 'accepted' and p2.response = 'accepted'
        and public.are_friends(p1.profile_id, p2.profile_id)
    loop
      insert into public.friendship_scores(user_low_id, user_high_id, score)
      values(first_user, second_user, 1)
      on conflict(user_low_id,user_high_id) do update
      set score = public.friendship_scores.score + 1, updated_at = now();
    end loop;
    insert into public.profile_badges(profile_id, badge_id)
      select profile_id, 'first-date' from public.date_participants
      where date_id = new.id and response = 'accepted' on conflict do nothing;
    insert into public.profile_badges(profile_id, badge_id)
      select p.profile_id, 'party-master' from public.date_participants p
      where p.date_id = new.id and p.response = 'accepted' and 5 <= (
        select count(*) from public.date_participants dp join public.dates d on d.id = dp.date_id
        where dp.profile_id = p.profile_id and dp.response = 'accepted' and d.status = 'completed'
      ) on conflict do nothing;
  end if;
  return new;
end;
$$;

-- Chuỗi cũng chỉ ghi nhận cho các cặp đang là bạn bè hợp lệ.
create or replace function public.update_completed_date_streaks()
returns trigger language plpgsql security definer set search_path = public as $$
declare first_user uuid; second_user uuid; qualified_week date;
begin
  if new.status = 'completed' and old.status <> 'completed' then
    qualified_week := date_trunc('week', new.starts_at at time zone 'Asia/Ho_Chi_Minh')::date;
    for first_user, second_user in
      select p1.profile_id, p2.profile_id
      from public.date_participants p1
      join public.date_participants p2 on p1.date_id = p2.date_id and p1.profile_id < p2.profile_id
      where p1.date_id = new.id and p1.response = 'accepted' and p2.response = 'accepted'
        and public.are_friends(p1.profile_id, p2.profile_id)
    loop
      insert into public.friendship_streaks(user_low_id,user_high_id,current_streak,longest_streak,last_qualified_week)
      values(first_user,second_user,1,1,qualified_week)
      on conflict(user_low_id,user_high_id) do update set
        current_streak = case
          when public.friendship_streaks.last_qualified_week = qualified_week then public.friendship_streaks.current_streak
          when public.friendship_streaks.last_qualified_week = qualified_week - 7 then public.friendship_streaks.current_streak + 1
          when public.friendship_streaks.last_qualified_week < qualified_week - 7 then 1
          else public.friendship_streaks.current_streak end,
        longest_streak = greatest(public.friendship_streaks.longest_streak, case
          when public.friendship_streaks.last_qualified_week = qualified_week then public.friendship_streaks.current_streak
          when public.friendship_streaks.last_qualified_week = qualified_week - 7 then public.friendship_streaks.current_streak + 1
          when public.friendship_streaks.last_qualified_week < qualified_week - 7 then 1
          else public.friendship_streaks.current_streak end),
        last_qualified_week = greatest(public.friendship_streaks.last_qualified_week, qualified_week), updated_at = now();
    end loop;
  end if;
  return new;
end;
$$;

-- Chỉ trả về chuỗi của quan hệ bạn bè đang hoạt động.
create or replace function public.get_my_friendship_streaks()
returns table(friend_id uuid, full_name text, username text, avatar_url text, current_streak integer, longest_streak integer, last_qualified_week date)
language sql stable security definer set search_path = public as $$
  with current_week as (
    select date_trunc('week', now() at time zone 'Asia/Ho_Chi_Minh')::date as week_start
  ), ranked as (
    select case when s.user_low_id = auth.uid() then s.user_high_id else s.user_low_id end as friend_id,
      case when s.last_qualified_week >= current_week.week_start - 7 then s.current_streak else 0 end as effective_streak,
      s.longest_streak, s.last_qualified_week
    from public.friendship_streaks s cross join current_week
    where auth.uid() in (s.user_low_id,s.user_high_id)
      and public.are_friends(s.user_low_id,s.user_high_id)
  )
  select p.id,p.full_name,p.username,p.avatar_url,ranked.effective_streak,ranked.longest_streak,ranked.last_qualified_week
  from ranked join public.profiles p on p.id = ranked.friend_id
  where ranked.effective_streak > 0
  order by ranked.effective_streak desc,ranked.longest_streak desc,ranked.last_qualified_week desc,p.full_name asc
  limit 5;
$$;

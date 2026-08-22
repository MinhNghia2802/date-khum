create or replace function public.refresh_my_date_statuses()
returns void language plpgsql security definer set search_path = public as $$
declare target uuid;
begin
  for target in select d.id from public.dates d where d.status in ('pending','upcoming') and d.starts_at <= now() and (d.creator_id = auth.uid() or public.is_date_member(d.id))
  loop perform public.refresh_date_status(target); end loop;
end;
$$;
grant execute on function public.refresh_my_date_statuses() to authenticated;

create or replace function public.refresh_date_status(target_date_id uuid)
returns public.date_status language plpgsql security definer set search_path = public as $$
declare current_status public.date_status; start_time timestamptz; accepted_count integer;
begin
  if not (public.is_date_creator(target_date_id) or public.is_date_member(target_date_id)) then raise exception 'Bạn không có quyền xem cuộc hẹn.' using errcode='insufficient_privilege'; end if;
  select d.status,d.starts_at,(select count(*) from public.date_participants p where p.date_id=d.id and p.response='accepted') into current_status,start_time,accepted_count from public.dates d where d.id=target_date_id for update;
  if current_status in ('pending','upcoming') and now() >= start_time then
    if accepted_count >= 2 then update public.dates set status='awaiting_review',updated_at=now() where id=target_date_id returning status into current_status;
    else update public.dates set status='cancelled',cancellation_reason='Hệ thống tự động hủy do không đủ số lượng người xác nhận tham gia trước giờ hẹn',updated_at=now() where id=target_date_id returning status into current_status; end if;
  end if;
  return current_status;
end;
$$;

create or replace function public.validate_date_participant()
returns trigger language plpgsql security definer set search_path = public as $$
declare owner_id uuid;
begin
  select creator_id into owner_id from public.dates where id=new.date_id;
  if new.profile_id <> owner_id and not public.are_friends(owner_id,new.profile_id) then raise exception 'Chỉ có thể mời người đã kết bạn.' using errcode='check_violation'; end if;
  if new.profile_id = owner_id then new.response := 'accepted'; new.responded_at := coalesce(new.responded_at,now()); end if;
  return new;
end;
$$;
drop trigger if exists date_participant_friend_check on public.date_participants;
create trigger date_participant_friend_check before insert or update of response on public.date_participants for each row execute function public.validate_date_participant();

drop policy if exists "Thành viên tải ảnh" on public.date_photos;
create policy "Thành viên tải ảnh sau khi hoàn thành" on public.date_photos for insert to authenticated with check (
  uploader_id=auth.uid() and public.is_date_member(date_id) and exists(select 1 from public.dates where id=date_id and status='completed')
);
drop policy if exists "Thành viên tải album" on storage.objects;
create policy "Thành viên tải album sau khi hoàn thành" on storage.objects for insert to authenticated with check (
  bucket_id='date-photos' and (storage.foldername(name))[1]=auth.uid()::text
  and public.is_date_member(((storage.foldername(name))[2])::uuid)
  and exists(select 1 from public.dates where id=((storage.foldername(name))[2])::uuid and status='completed')
);

create index if not exists debts_creditor_status_idx on public.debts(creditor_id,status,created_at desc);
create index if not exists debts_debtor_status_idx on public.debts(debtor_id,status,created_at desc);
create index if not exists debt_events_debt_created_idx on public.debt_events(debt_id,created_at);

create or replace function public.award_score_badges()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.score >= 10 then
    insert into public.profile_badges(profile_id,badge_id) values(new.user_low_id,'hardcore-friend'),(new.user_high_id,'hardcore-friend') on conflict do nothing;
  end if;
  return new;
end;
$$;
drop trigger if exists friendship_score_badges on public.friendship_scores;
create trigger friendship_score_badges after insert or update of score on public.friendship_scores for each row execute function public.award_score_badges();

create or replace function public.notify_friend_response()
returns trigger language plpgsql security definer set search_path=public as $$
declare actor_name text;
begin
  if old.status='pending' and new.status in ('accepted','declined') then
    select full_name into actor_name from public.profiles where id=new.addressee_id;
    insert into public.notifications(recipient_id,actor_id,kind,title,body,entity_id)
    values(new.requester_id,new.addressee_id,'friend_response',coalesce(actor_name,'Người bạn') || case when new.status='accepted' then ' đã chấp nhận lời mời' else ' đã từ chối lời mời' end,'Mở trang Bạn bè để xem cập nhật.',new.id);
  end if;
  return new;
end;
$$;
drop trigger if exists notify_on_friend_response on public.friendships;
create trigger notify_on_friend_response after update of status on public.friendships for each row execute function public.notify_friend_response();

-- Có thể gọi mỗi 5 phút bằng Supabase Cron; truy vấn chống gửi trùng theo cuộc hẹn/người nhận.
create or replace function public.send_upcoming_date_reminders()
returns integer language plpgsql security definer set search_path=public as $$
declare inserted_count integer;
begin
  insert into public.notifications(recipient_id,actor_id,kind,title,body,entity_id)
  select p.profile_id,d.creator_id,'date_reminder',d.title,'Cuộc hẹn sẽ bắt đầu trong vòng một giờ.',d.id
  from public.dates d join public.date_participants p on p.date_id=d.id and p.response='accepted'
  where d.status='upcoming' and d.starts_at > now() and d.starts_at <= now()+interval '1 hour'
    and not exists(select 1 from public.notifications n where n.recipient_id=p.profile_id and n.kind='date_reminder' and n.entity_id=d.id);
  get diagnostics inserted_count = row_count; return inserted_count;
end;
$$;

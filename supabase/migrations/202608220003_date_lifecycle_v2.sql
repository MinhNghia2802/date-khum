-- Đồng bộ dữ liệu hiện có với vòng đời cuộc hẹn mới.
do $$ begin
  if exists (select 1 from pg_enum e join pg_type t on t.oid = e.enumtypid where t.typname = 'date_status' and e.enumlabel = 'confirmed') then
    alter type public.date_status rename value 'confirmed' to 'upcoming';
  end if;
  if exists (select 1 from pg_enum e join pg_type t on t.oid = e.enumtypid where t.typname = 'date_status' and e.enumlabel = 'in_progress') then
    alter type public.date_status rename value 'in_progress' to 'awaiting_review';
  end if;
end $$;
alter table public.dates add column if not exists cancellation_reason text check (cancellation_reason is null or char_length(cancellation_reason) between 1 and 300);

do $$ begin
  if exists (select 1 from pg_enum e join pg_type t on t.oid = e.enumtypid where t.typname = 'date_status' and e.enumlabel = 'failed') then
    alter table public.dates disable trigger dates_lifecycle;
    update public.dates set status = 'cancelled', cancellation_reason = coalesce(cancellation_reason, 'Cuộc hẹn không hoàn thành.') where status::text = 'failed';
    alter table public.dates enable trigger dates_lifecycle;
  end if;
end $$;

create or replace function public.sync_date_confirmation()
returns trigger language plpgsql security definer set search_path = public as $$
declare accepted_count integer; invited_count integer; declined_count integer; start_time timestamptz;
begin
  select d.starts_at into start_time from public.dates d where d.id = new.date_id;
  select count(*) filter (where p.response = 'accepted'), count(*) filter (where p.profile_id <> d.creator_id), count(*) filter (where p.profile_id <> d.creator_id and p.response = 'declined')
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

create or replace function public.refresh_date_status(target_date_id uuid)
returns public.date_status language plpgsql security definer set search_path = public as $$
declare current_status public.date_status; start_time timestamptz;
begin
  select status, starts_at into current_status, start_time from public.dates where id = target_date_id;
  if current_status in ('pending','upcoming') and now() >= start_time then update public.dates set status = 'awaiting_review', updated_at = now() where id = target_date_id returning status into current_status; end if;
  return current_status;
end;
$$;

create or replace function public.notify_date_status()
returns trigger language plpgsql security definer set search_path = public as $$
declare receiver uuid; status_text text;
begin
  if old.status = new.status then return new; end if;
  status_text := case new.status::text
    when 'upcoming' then 'Cuộc hẹn sắp diễn ra.'
    when 'awaiting_review' then 'Cuộc hẹn đang chờ đánh giá.'
    when 'completed' then 'Cuộc hẹn đã hoàn thành, mỗi cặp được cộng 1 điểm.'
    when 'cancelled' then 'Cuộc hẹn đã bị hủy.'
    else 'Trạng thái cuộc hẹn vừa thay đổi.' end;
  for receiver in select profile_id from public.date_participants where date_id = new.id and profile_id <> new.creator_id loop
    insert into public.notifications(recipient_id, actor_id, kind, title, body, entity_id) values(receiver, new.creator_id, 'date_status', new.title, status_text, new.id);
  end loop;
  return new;
end;
$$;

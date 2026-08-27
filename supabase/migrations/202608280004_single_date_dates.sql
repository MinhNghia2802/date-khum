-- Cuộc hẹn chỉ còn một ngày; starts_at được chuẩn hóa về đầu ngày tại Việt Nam.
do $$
declare constraint_name text;
begin
  for constraint_name in
    select c.conname
    from pg_constraint c
    where c.conrelid = 'public.dates'::regclass
      and c.contype = 'c'
      and pg_get_constraintdef(c.oid) ilike '%starts_at%'
      and pg_get_constraintdef(c.oid) ilike '%ends_at%'
  loop
    execute format('alter table public.dates drop constraint if exists %I', constraint_name);
  end loop;
end;
$$;

alter table public.dates alter column ends_at drop not null;

update public.dates
set starts_at = ((starts_at at time zone 'Asia/Ho_Chi_Minh')::date::timestamp at time zone 'Asia/Ho_Chi_Minh'),
    ends_at = null;

comment on column public.dates.starts_at is 'Ngày diễn ra cuộc hẹn, lưu tại 00:00 theo Asia/Ho_Chi_Minh.';
comment on column public.dates.ends_at is 'Không còn sử dụng; giữ nullable để tương thích dữ liệu và client cũ.';

create or replace function public.sync_date_confirmation()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  accepted_count integer;
  invited_count integer;
  declined_count integer;
  meeting_day date;
begin
  select (d.starts_at at time zone 'Asia/Ho_Chi_Minh')::date
    into meeting_day
  from public.dates d
  where d.id = new.date_id;

  select count(*) filter (where p.response = 'accepted'),
         count(*) filter (where p.profile_id <> d.creator_id),
         count(*) filter (where p.profile_id <> d.creator_id and p.response = 'declined')
    into accepted_count, invited_count, declined_count
  from public.date_participants p
  join public.dates d on d.id = p.date_id
  where p.date_id = new.date_id;

  if invited_count > 0 and declined_count = invited_count then
    update public.dates
    set status = 'cancelled',
        cancellation_reason = coalesce(cancellation_reason, 'Không còn người tham gia.'),
        updated_at = now()
    where id = new.date_id and status in ('pending', 'upcoming');
  elsif accepted_count >= 2
    and (now() at time zone 'Asia/Ho_Chi_Minh')::date <= meeting_day then
    update public.dates
    set status = 'upcoming', updated_at = now()
    where id = new.date_id and status = 'pending';
  end if;
  return new;
end;
$$;

create or replace function public.refresh_date_status(target_date_id uuid)
returns public.date_status language plpgsql security definer set search_path = public as $$
declare
  current_status public.date_status;
  meeting_day date;
  accepted_count integer;
begin
  if not (public.is_date_creator(target_date_id) or public.is_date_member(target_date_id)) then
    raise exception 'Bạn không có quyền xem cuộc hẹn.' using errcode = 'insufficient_privilege';
  end if;

  select d.status,
         (d.starts_at at time zone 'Asia/Ho_Chi_Minh')::date,
         (select count(*) from public.date_participants p where p.date_id = d.id and p.response = 'accepted')
    into current_status, meeting_day, accepted_count
  from public.dates d
  where d.id = target_date_id
  for update;

  if current_status in ('pending', 'upcoming')
    and (now() at time zone 'Asia/Ho_Chi_Minh')::date > meeting_day then
    if accepted_count >= 2 then
      update public.dates set status = 'awaiting_review', updated_at = now()
      where id = target_date_id returning status into current_status;
    else
      update public.dates
      set status = 'cancelled',
          cancellation_reason = 'Hệ thống tự động hủy do không đủ số lượng người xác nhận tham gia trong ngày hẹn',
          updated_at = now()
      where id = target_date_id returning status into current_status;
    end if;
  end if;
  return current_status;
end;
$$;

create or replace function public.refresh_my_date_statuses()
returns void language plpgsql security definer set search_path = public as $$
declare target uuid;
begin
  for target in
    select d.id
    from public.dates d
    where d.status in ('pending', 'upcoming')
      and (now() at time zone 'Asia/Ho_Chi_Minh')::date > (d.starts_at at time zone 'Asia/Ho_Chi_Minh')::date
      and (d.creator_id = auth.uid() or public.is_date_member(d.id))
  loop
    perform public.refresh_date_status(target);
  end loop;
end;
$$;

create or replace function public.send_upcoming_date_reminders()
returns integer language plpgsql security definer set search_path = public as $$
declare inserted_count integer;
begin
  insert into public.notifications(recipient_id, actor_id, kind, title, body, entity_id)
  select p.profile_id, d.creator_id, 'date_reminder', d.title, 'Cuộc hẹn của tụi mình diễn ra hôm nay.', d.id
  from public.dates d
  join public.date_participants p on p.date_id = d.id and p.response = 'accepted'
  where d.status = 'upcoming'
    and (d.starts_at at time zone 'Asia/Ho_Chi_Minh')::date = (now() at time zone 'Asia/Ho_Chi_Minh')::date
    and not exists (
      select 1 from public.notifications n
      where n.recipient_id = p.profile_id and n.kind = 'date_reminder' and n.entity_id = d.id
    );
  get diagnostics inserted_count = row_count;
  return inserted_count;
end;
$$;

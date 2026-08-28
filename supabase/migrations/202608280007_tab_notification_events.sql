-- Bổ sung các sự kiện còn thiếu để chấm thông báo theo từng tab hoạt động đầy đủ.

create or replace function public.notify_date_participant_response()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  owner_id uuid;
  date_title text;
  actor_name text;
begin
  if old.response is not distinct from new.response or new.response not in ('accepted', 'declined') then
    return new;
  end if;

  select d.creator_id, d.title into owner_id, date_title
  from public.dates d where d.id = new.date_id;

  if new.profile_id = owner_id then return new; end if;
  select full_name into actor_name from public.profiles where id = new.profile_id;

  insert into public.notifications(recipient_id, actor_id, kind, title, body, entity_id)
  values (
    owner_id,
    new.profile_id,
    case when new.response = 'accepted' then 'date_accepted' else 'date_declined' end,
    coalesce(actor_name, 'Một thành viên') || case when new.response = 'accepted' then ' đã đồng ý tham gia' else ' đã từ chối tham gia' end,
    date_title,
    new.date_id
  );
  return new;
end;
$$;

drop trigger if exists notify_on_date_participant_response on public.date_participants;
create trigger notify_on_date_participant_response
after update of response on public.date_participants
for each row execute function public.notify_date_participant_response();

create or replace function public.notify_date_photo_uploaded()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  date_title text;
  actor_name text;
begin
  select title into date_title from public.dates where id = new.date_id;
  select full_name into actor_name from public.profiles where id = new.uploader_id;

  insert into public.notifications(recipient_id, actor_id, kind, title, body, entity_id)
  select
    participant.profile_id,
    new.uploader_id,
    'date_photo_uploaded',
    coalesce(actor_name, 'Một người bạn') || ' vừa thêm ảnh kỷ niệm',
    date_title,
    new.date_id
  from public.date_participants participant
  where participant.date_id = new.date_id
    and participant.response = 'accepted'
    and participant.profile_id <> new.uploader_id;

  return new;
end;
$$;

drop trigger if exists notify_on_date_photo_uploaded on public.date_photos;
create trigger notify_on_date_photo_uploaded
after insert on public.date_photos
for each row execute function public.notify_date_photo_uploaded();

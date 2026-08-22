-- Thông báo in-app cho lời mời bạn bè và thay đổi cuộc hẹn.
create or replace function public.notify_friend_request()
returns trigger language plpgsql security definer set search_path = public as $$
declare actor_name text;
begin
  select full_name into actor_name from public.profiles where id = new.requester_id;
  insert into public.notifications(recipient_id, actor_id, kind, title, body, entity_id)
  values(new.addressee_id, new.requester_id, 'friend_request', coalesce(actor_name, 'Một người bạn') || ' muốn kết bạn', 'Mở trang Bạn bè để phản hồi lời mời.', new.id);
  return new;
end;
$$;
create trigger notify_on_friend_request after insert on public.friendships for each row execute function public.notify_friend_request();

create or replace function public.notify_date_invitation()
returns trigger language plpgsql security definer set search_path = public as $$
declare owner_id uuid; date_title text; owner_name text;
begin
  select d.creator_id, d.title, p.full_name into owner_id, date_title, owner_name from public.dates d join public.profiles p on p.id = d.creator_id where d.id = new.date_id;
  if new.profile_id <> owner_id then
    insert into public.notifications(recipient_id, actor_id, kind, title, body, entity_id)
    values(new.profile_id, owner_id, 'date_invitation', owner_name || ' mời bạn tham gia', date_title, new.date_id);
  end if;
  return new;
end;
$$;
create trigger notify_on_date_invitation after insert on public.date_participants for each row execute function public.notify_date_invitation();

create or replace function public.notify_date_status()
returns trigger language plpgsql security definer set search_path = public as $$
declare receiver uuid; status_text text;
begin
  if old.status = new.status then return new; end if;
  status_text := case new.status when 'upcoming' then 'Cuộc hẹn sắp diễn ra.' when 'awaiting_review' then 'Cuộc hẹn đang chờ đánh giá.' when 'completed' then 'Cuộc hẹn đã hoàn thành, mỗi cặp được cộng 1 điểm.' when 'cancelled' then 'Cuộc hẹn đã bị hủy.' else 'Trạng thái cuộc hẹn vừa thay đổi.' end;
  for receiver in select profile_id from public.date_participants where date_id = new.id and profile_id <> new.creator_id loop
    insert into public.notifications(recipient_id, actor_id, kind, title, body, entity_id) values(receiver, new.creator_id, 'date_status', new.title, status_text, new.id);
  end loop;
  return new;
end;
$$;
create trigger notify_on_date_status after update of status on public.dates for each row execute function public.notify_date_status();

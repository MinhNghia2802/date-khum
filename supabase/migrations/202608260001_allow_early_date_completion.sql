-- Cho phép người tạo xác nhận cuộc hẹn hoàn thành sớm từ trạng thái upcoming.
create or replace function public.enforce_date_lifecycle()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.status = new.status then return new; end if;
  if new.status = 'cancelled' and (new.cancellation_reason is null or char_length(trim(new.cancellation_reason)) = 0 or char_length(new.cancellation_reason) > 300) then
    raise exception 'Lý do hủy bắt buộc, tối đa 300 ký tự.' using errcode = 'check_violation';
  end if;
  if (old.status = 'pending' and new.status in ('upcoming','awaiting_review','cancelled'))
    or (old.status = 'upcoming' and new.status in ('awaiting_review','cancelled','completed'))
    or (old.status = 'awaiting_review' and new.status in ('completed','cancelled')) then
    return new;
  end if;
  raise exception 'Chuyển trạng thái cuộc hẹn không hợp lệ: % -> %', old.status, new.status using errcode = 'check_violation';
end;
$$;

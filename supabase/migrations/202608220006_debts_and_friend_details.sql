create type public.debt_status as enum ('unpaid', 'submitted', 'rejected', 'confirmed');

create table public.bank_accounts (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  bank_code text not null,
  account_number text not null,
  account_name text not null,
  updated_at timestamptz not null default now()
);

create table public.receipt_shares (
  receipt_id uuid not null references public.receipts(id) on delete cascade,
  profile_id uuid not null references public.profiles(id),
  amount bigint not null check (amount >= 0),
  primary key (receipt_id, profile_id)
);

create table public.debts (
  id uuid primary key default gen_random_uuid(),
  receipt_id uuid not null references public.receipts(id),
  creditor_id uuid not null references public.profiles(id),
  debtor_id uuid not null references public.profiles(id),
  amount bigint not null check (amount > 0),
  status public.debt_status not null default 'unpaid',
  payment_code text not null unique default ('DK ' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))),
  transaction_reference text,
  payment_note text check (payment_note is null or char_length(payment_note) <= 300),
  receipt_path text,
  rejection_reason text check (rejection_reason is null or char_length(rejection_reason) between 1 and 300),
  submitted_at timestamptz,
  submitted_by uuid references public.profiles(id),
  confirmed_at timestamptz,
  confirmed_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (receipt_id, creditor_id, debtor_id),
  check (creditor_id <> debtor_id)
);

create table public.debt_events (
  id uuid primary key default gen_random_uuid(),
  debt_id uuid not null references public.debts(id),
  actor_id uuid not null references public.profiles(id),
  from_status public.debt_status,
  to_status public.debt_status not null,
  reason text,
  idempotency_key text not null,
  created_at timestamptz not null default now(),
  unique (debt_id, idempotency_key)
);

alter table public.receipt_shares enable row level security;
alter table public.debts enable row level security;
alter table public.debt_events enable row level security;
alter table public.bank_accounts enable row level security;

create policy "Chủ tài khoản quản lý ngân hàng" on public.bank_accounts for all to authenticated
using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy "Người nợ xem ngân hàng đúng chủ nợ" on public.bank_accounts for select to authenticated
using (exists (select 1 from public.debts d where d.creditor_id = profile_id and d.debtor_id = auth.uid() and d.status <> 'confirmed'));

create policy "Thành viên xem tổng phần hóa đơn" on public.receipt_shares for select to authenticated
using (profile_id = auth.uid() or exists (
  select 1 from public.receipts r where r.id = receipt_id and (r.payer_id = auth.uid() or r.uploader_id = auth.uid())
));
create policy "Hai bên xem công nợ" on public.debts for select to authenticated
using (auth.uid() in (creditor_id, debtor_id));
create policy "Hai bên xem lịch sử công nợ" on public.debt_events for select to authenticated
using (exists (select 1 from public.debts d where d.id = debt_id and auth.uid() in (d.creditor_id, d.debtor_id)));

create or replace function public.finalize_receipt(target_receipt_id uuid, shares jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare r public.receipts; share jsonb; share_profile uuid; share_amount bigint; summed bigint := 0;
begin
  select * into r from public.receipts where id = target_receipt_id for update;
  if r.id is null or r.uploader_id <> auth.uid() then raise exception 'Bạn không có quyền chốt hóa đơn này.' using errcode = 'insufficient_privilege'; end if;
  if jsonb_typeof(shares) <> 'array' then raise exception 'Danh sách chia tiền không hợp lệ.' using errcode = 'check_violation'; end if;
  delete from public.receipt_shares where receipt_id = r.id;
  for share in select * from jsonb_array_elements(shares) loop
    share_profile := (share->>'profileId')::uuid;
    share_amount := (share->>'amount')::bigint;
    if share_amount < 0 or not exists (select 1 from public.date_participants where date_id = r.date_id and profile_id = share_profile and response = 'accepted') then
      raise exception 'Phần chia hóa đơn không hợp lệ.' using errcode = 'check_violation';
    end if;
    insert into public.receipt_shares(receipt_id, profile_id, amount) values(r.id, share_profile, share_amount);
    summed := summed + share_amount;
  end loop;
  if summed <> r.total then raise exception 'Tổng phần chia phải bằng tổng hóa đơn.' using errcode = 'check_violation'; end if;

  insert into public.debts(receipt_id, creditor_id, debtor_id, amount)
  select r.id, r.payer_id, s.profile_id, s.amount from public.receipt_shares s
  where s.receipt_id = r.id and s.profile_id <> r.payer_id and s.amount > 0
  on conflict(receipt_id, creditor_id, debtor_id) do nothing;

  insert into public.debt_events(debt_id, actor_id, from_status, to_status, idempotency_key)
  select d.id, auth.uid(), null, 'unpaid', 'create:' || d.id from public.debts d where d.receipt_id = r.id
  on conflict(debt_id, idempotency_key) do nothing;

  insert into public.notifications(recipient_id, actor_id, kind, title, body, entity_id)
  select d.debtor_id, r.payer_id, 'debt_created', 'Khoản cần thanh toán mới',
    'Bạn có một khoản cần thanh toán từ hóa đơn vừa được chốt.', d.id
  from public.debts d where d.receipt_id = r.id and not exists (
    select 1 from public.notifications n where n.recipient_id = d.debtor_id and n.kind = 'debt_created' and n.entity_id = d.id
  );
end;
$$;

create or replace function public.transition_debt(
  target_debt_id uuid, expected_status public.debt_status, next_status public.debt_status,
  request_key text, transition_reason text default null, transaction_ref text default null, note text default null
) returns public.debts language plpgsql security definer set search_path = public as $$
declare d public.debts; existing_event public.debt_events; notification_title text; notification_body text; recipient uuid;
begin
  if request_key is null or char_length(trim(request_key)) < 8 then raise exception 'Khóa chống trùng không hợp lệ.' using errcode = 'check_violation'; end if;
  select * into existing_event from public.debt_events where debt_id = target_debt_id and idempotency_key = request_key;
  if existing_event.id is not null then select * into d from public.debts where id = target_debt_id; return d; end if;
  select * into d from public.debts where id = target_debt_id for update;
  if d.id is null or auth.uid() not in (d.creditor_id, d.debtor_id) then raise exception 'Không tìm thấy khoản thanh toán.' using errcode = 'insufficient_privilege'; end if;
  if d.status <> expected_status then raise exception 'Trạng thái khoản thanh toán đã thay đổi. Vui lòng tải lại.' using errcode = 'serialization_failure'; end if;

  if next_status = 'submitted' then
    if auth.uid() <> d.debtor_id or expected_status not in ('unpaid','rejected') then raise exception 'Chỉ người nợ được báo đã thanh toán.' using errcode = 'insufficient_privilege'; end if;
    update public.debts set status='submitted', transaction_reference=nullif(trim(transaction_ref),''), payment_note=nullif(trim(note),''), rejection_reason=null, submitted_at=now(), submitted_by=auth.uid(), updated_at=now() where id=d.id returning * into d;
    recipient := d.creditor_id; notification_title := 'Đã báo thanh toán'; notification_body := 'Người nợ đã báo chuyển khoản. Vui lòng kiểm tra và xác nhận.';
  elsif next_status = 'confirmed' then
    if auth.uid() <> d.creditor_id or expected_status <> 'submitted' then raise exception 'Chỉ chủ nợ được xác nhận đã nhận tiền.' using errcode = 'insufficient_privilege'; end if;
    update public.debts set status='confirmed', confirmed_at=now(), confirmed_by=auth.uid(), updated_at=now() where id=d.id returning * into d;
    recipient := d.debtor_id; notification_title := 'Thanh toán đã được xác nhận'; notification_body := 'Chủ nợ đã xác nhận nhận đủ tiền.';
  elsif next_status = 'rejected' then
    if auth.uid() <> d.creditor_id or expected_status <> 'submitted' then raise exception 'Chỉ chủ nợ được từ chối xác nhận.' using errcode = 'insufficient_privilege'; end if;
    if transition_reason is null or char_length(trim(transition_reason)) not between 1 and 300 then raise exception 'Lý do từ chối phải từ 1 đến 300 ký tự.' using errcode = 'check_violation'; end if;
    update public.debts set status='rejected', rejection_reason=trim(transition_reason), updated_at=now() where id=d.id returning * into d;
    recipient := d.debtor_id; notification_title := 'Thanh toán chưa được xác nhận'; notification_body := 'Lý do: ' || trim(transition_reason);
  else raise exception 'Chuyển trạng thái không hợp lệ.' using errcode = 'check_violation'; end if;

  insert into public.debt_events(debt_id,actor_id,from_status,to_status,reason,idempotency_key)
  values(d.id,auth.uid(),expected_status,next_status,transition_reason,request_key);
  insert into public.notifications(recipient_id,actor_id,kind,title,body,entity_id)
  values(recipient,auth.uid(),'debt_status',notification_title,notification_body,d.id);
  return d;
end;
$$;

grant execute on function public.finalize_receipt(uuid,jsonb) to authenticated;
grant execute on function public.transition_debt(uuid,public.debt_status,public.debt_status,text,text,text,text) to authenticated;

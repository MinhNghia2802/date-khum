-- Album kỷ niệm, chia bill và VietQR: bổ sung tương thích cho schema hiện hành.
alter table public.profiles add column if not exists bank_qr_url text;

alter table public.date_photos add column if not exists photo_url text;
alter table public.date_photos add column if not exists width integer check (width is null or width > 0);
alter table public.date_photos add column if not exists height integer check (height is null or height > 0);
alter table public.date_photos drop constraint if exists date_photos_caption_check;
alter table public.date_photos add constraint date_photos_caption_check check (caption is null or char_length(caption) <= 50);

create table if not exists public.photo_reactions (
  id uuid primary key default gen_random_uuid(),
  photo_id uuid not null references public.date_photos(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reaction_type varchar(20) not null check (reaction_type in ('heart','haha','like','wow','fire')),
  created_at timestamptz not null default now(),
  unique(photo_id,user_id,reaction_type)
);
alter table public.photo_reactions enable row level security;
create policy "Thành viên xem cảm xúc" on public.photo_reactions for select to authenticated
using (public.is_date_member((select date_id from public.date_photos where id=photo_id)));
create policy "Thành viên thả cảm xúc" on public.photo_reactions for insert to authenticated
with check (user_id=auth.uid() and public.is_date_member((select date_id from public.date_photos where id=photo_id)));
create policy "Người dùng gỡ cảm xúc" on public.photo_reactions for delete to authenticated using(user_id=auth.uid());

drop policy if exists "Thành viên xem album" on public.date_photos;
drop policy if exists "Thành viên tải ảnh" on public.date_photos;
drop policy if exists "Thành viên tải ảnh sau khi hoàn thành" on public.date_photos;
drop policy if exists "Người tải xóa ảnh" on public.date_photos;
create policy "Thành viên xem album" on public.date_photos for select to authenticated
using (exists(select 1 from public.date_participants p where p.date_id=date_photos.date_id and p.profile_id=auth.uid() and p.response='accepted'));
create policy "Thành viên tải ảnh" on public.date_photos for insert to authenticated with check (
 uploader_id=auth.uid() and exists(select 1 from public.dates d join public.date_participants p on p.date_id=d.id
 where d.id=date_photos.date_id and d.status='completed' and p.profile_id=auth.uid() and p.response='accepted')
 and (select count(*) from public.date_photos x where x.date_id=date_photos.date_id)<10);
create policy "Chủ ảnh hoặc host xóa ảnh" on public.date_photos for delete to authenticated
using(uploader_id=auth.uid() or public.is_date_creator(date_id));

drop policy if exists "Thành viên tải album sau khi hoàn thành" on storage.objects;
create policy "Thành viên tải album hoàn thành" on storage.objects for insert to authenticated with check (
 bucket_id='date-photos' and (storage.foldername(name))[1]=auth.uid()::text
 and exists(select 1 from public.dates d join public.date_participants p on p.date_id=d.id
 where d.id=((storage.foldername(name))[2])::uuid and d.status='completed'
 and p.profile_id=auth.uid() and p.response='accepted')
 and (select count(*) from public.date_photos x where x.date_id=((storage.foldername(name))[2])::uuid)<10
);

alter table public.receipts add column if not exists title varchar(255);
alter table public.receipts add column if not exists receipt_image_url text;
alter table public.receipts add column if not exists status varchar(20) not null default 'draft' check(status in ('draft','finalized','cancelled'));
alter table public.receipts add column if not exists updated_at timestamptz not null default now();
alter table public.expense_items add column if not exists allocation_type varchar(20) not null default 'all' check(allocation_type in ('solo','all','custom','portion'));
alter table public.expense_assignments add column if not exists portion_count integer not null default 1 check(portion_count>0);

alter table public.debts add column if not exists date_id uuid references public.dates(id);
alter table public.debts add column if not exists payment_method varchar(20) check(payment_method in ('vietqr','cash'));
alter table public.debts add column if not exists rejected_at timestamptz;
alter table public.debts add column if not exists last_nudged_at timestamptz;
update public.debts d set date_id=r.date_id from public.receipts r where r.id=d.receipt_id and d.date_id is null;

create or replace function public.toggle_photo_reaction(target_photo_id uuid,target_type text)
returns void language plpgsql security definer set search_path=public as $$
begin
 if target_type not in ('heart','haha','like','wow','fire') then raise exception 'Cảm xúc không hợp lệ.'; end if;
 if not exists(select 1 from public.date_photos x join public.date_participants p on p.date_id=x.date_id
   where x.id=target_photo_id and p.profile_id=auth.uid() and p.response='accepted') then raise exception 'Bạn không có quyền thả cảm xúc.'; end if;
 if exists(select 1 from public.photo_reactions where photo_id=target_photo_id and user_id=auth.uid() and reaction_type=target_type) then
   delete from public.photo_reactions where photo_id=target_photo_id and user_id=auth.uid() and reaction_type=target_type;
 else
   delete from public.photo_reactions where photo_id=target_photo_id and user_id=auth.uid();
   insert into public.photo_reactions(photo_id,user_id,reaction_type) values(target_photo_id,auth.uid(),target_type);
 end if;
end; $$;
grant execute on function public.toggle_photo_reaction(uuid,text) to authenticated;

create or replace function public.notify_completed_date_album()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 if new.status='completed' and old.status<>'completed' then
  insert into public.notifications(recipient_id,actor_id,kind,title,body,entity_id)
  select p.profile_id,new.creator_id,'date_album_ready','Album kỷ niệm đã mở',
   'Cuộc hẹn '||new.title||' đã hoàn thành! Hãy cùng chia sẻ những bức ảnh kỷ niệm đáng nhớ nhé 📸',new.id
  from public.date_participants p where p.date_id=new.id and p.response='accepted'
  and not exists(select 1 from public.notifications n where n.recipient_id=p.profile_id and n.kind='date_album_ready' and n.entity_id=new.id);
 end if; return new;
end; $$;
drop trigger if exists date_completed_album_notification on public.dates;
create trigger date_completed_album_notification after update of status on public.dates for each row execute function public.notify_completed_date_album();

-- Khóa hóa đơn sau khi có bất kỳ khoản nợ đã xác nhận.
create or replace function public.guard_locked_receipt() returns trigger language plpgsql as $$
begin
 if exists(select 1 from public.debts where receipt_id=old.id and status='confirmed') then raise exception 'Hóa đơn đã khóa vì đã có thanh toán được xác nhận.'; end if;
 return case when tg_op='DELETE' then old else new end;
end; $$;
drop trigger if exists receipts_lock_confirmed on public.receipts;
create trigger receipts_lock_confirmed before update or delete on public.receipts for each row execute function public.guard_locked_receipt();

alter publication supabase_realtime add table public.photo_reactions;

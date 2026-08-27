do $$
declare
  constraint_name text;
begin
  select conname into constraint_name
  from pg_constraint
  where conrelid = 'public.dates'::regclass
    and contype = 'c'
    and pg_get_constraintdef(oid) ilike '%ends_at > starts_at%'
  limit 1;

  if constraint_name is not null then
    execute format('alter table public.dates drop constraint %I', constraint_name);
  end if;
end;
$$;

alter table public.dates
  add constraint dates_time_order_check check (ends_at >= starts_at);

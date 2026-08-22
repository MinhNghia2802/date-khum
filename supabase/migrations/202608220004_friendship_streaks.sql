create table public.friendship_streaks (
  user_low_id uuid not null references public.profiles(id) on delete cascade,
  user_high_id uuid not null references public.profiles(id) on delete cascade,
  current_streak integer not null default 0 check (current_streak >= 0),
  longest_streak integer not null default 0 check (longest_streak >= 0),
  last_qualified_week date,
  updated_at timestamptz not null default now(),
  primary key (user_low_id, user_high_id),
  check (user_low_id < user_high_id)
);

alter table public.friendship_streaks enable row level security;
create policy "Người trong cặp xem chuỗi" on public.friendship_streaks for select to authenticated using (auth.uid() in (user_low_id, user_high_id));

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
    loop
      insert into public.friendship_streaks(user_low_id, user_high_id, current_streak, longest_streak, last_qualified_week)
      values(first_user, second_user, 1, 1, qualified_week)
      on conflict(user_low_id, user_high_id) do update set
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
        last_qualified_week = greatest(public.friendship_streaks.last_qualified_week, qualified_week),
        updated_at = now();
    end loop;
  end if;
  return new;
end;
$$;

create trigger date_completed_streaks after update of status on public.dates for each row execute function public.update_completed_date_streaks();

-- Tính lại dữ liệu lịch sử theo các tuần liên tiếp của từng cặp.
with pair_weeks as (
  select distinct p1.profile_id as user_low_id, p2.profile_id as user_high_id,
    date_trunc('week', d.starts_at at time zone 'Asia/Ho_Chi_Minh')::date as week_start
  from public.dates d
  join public.date_participants p1 on p1.date_id = d.id and p1.response = 'accepted'
  join public.date_participants p2 on p2.date_id = d.id and p2.response = 'accepted' and p1.profile_id < p2.profile_id
  where d.status = 'completed'
), numbered as (
  select *, row_number() over (partition by user_low_id, user_high_id order by week_start) as row_number from pair_weeks
), islands as (
  select user_low_id, user_high_id, week_start, week_start - (row_number::integer * 7) as island_key from numbered
), island_stats as (
  select user_low_id, user_high_id, island_key, count(*)::integer as streak_length, max(week_start) as last_week
  from islands group by user_low_id, user_high_id, island_key
), pair_stats as (
  select user_low_id, user_high_id, max(streak_length)::integer as longest_streak from island_stats group by user_low_id, user_high_id
), latest as (
  select distinct on (user_low_id, user_high_id) user_low_id, user_high_id, streak_length, last_week
  from island_stats order by user_low_id, user_high_id, last_week desc
)
insert into public.friendship_streaks(user_low_id, user_high_id, current_streak, longest_streak, last_qualified_week)
select latest.user_low_id, latest.user_high_id, latest.streak_length, pair_stats.longest_streak, latest.last_week
from latest join pair_stats using (user_low_id, user_high_id)
on conflict(user_low_id, user_high_id) do update set current_streak = excluded.current_streak, longest_streak = excluded.longest_streak, last_qualified_week = excluded.last_qualified_week, updated_at = now();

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
    where auth.uid() in (s.user_low_id, s.user_high_id)
  )
  select p.id, p.full_name, p.username, p.avatar_url, ranked.effective_streak, ranked.longest_streak, ranked.last_qualified_week
  from ranked join public.profiles p on p.id = ranked.friend_id
  where ranked.effective_streak > 0
  order by ranked.effective_streak desc, ranked.longest_streak desc, ranked.last_qualified_week desc, p.full_name asc
  limit 5;
$$;

grant execute on function public.get_my_friendship_streaks() to authenticated;

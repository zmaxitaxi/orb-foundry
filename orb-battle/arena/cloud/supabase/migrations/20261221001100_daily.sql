begin;
-- Private, self-reported progress. No public leaderboard or award privileges.
create table public.orb_daily_completions(
 user_id uuid not null references auth.users(id) on delete cascade,
 game text not null check (game in ('battle','race')),
 played_on date not null,
 primary key (user_id,game,played_on)
);
alter table public.orb_daily_completions enable row level security;
revoke all on public.orb_daily_completions from public, anon, authenticated;

create function public.orb_daily(p_game text,p_day date default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 viewer uuid := auth.uid();
 today date := (now() at time zone 'UTC')::date;
begin
 if viewer is null or p_game is null or p_game not in ('battle','race') then
  raise exception 'Invalid daily request';
 end if;
 if p_day is not null then
  if p_day <> today then raise exception 'Daily expired'; end if;
  insert into public.orb_daily_completions(user_id,game,played_on)
   values(viewer,p_game,today) on conflict do nothing;
 end if;
 return (select coalesce(jsonb_agg(played_on order by played_on),'[]'::jsonb)
  from public.orb_daily_completions where user_id=viewer and game=p_game);
end $$;
revoke all on function public.orb_daily(text,date) from public,anon;
grant execute on function public.orb_daily(text,date) to authenticated;
commit;

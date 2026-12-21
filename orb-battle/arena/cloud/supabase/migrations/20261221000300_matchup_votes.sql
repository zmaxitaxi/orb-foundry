begin;
create table public.orb_votes (
  week_start date not null,
  game text not null check (game in ('battle','race')),
  user_id uuid not null references auth.users(id) on delete cascade,
  pick integer not null check (pick between 0 and 2),
  primary key (week_start,game,user_id)
);
create index orb_votes_user on public.orb_votes(user_id);
alter table public.orb_votes enable row level security;
revoke all on public.orb_votes from public, anon, authenticated;

-- Only the aggregate and the caller's own selection leave the database.
create function public.orb_poll(p_game text, p_week date default null, p_pick integer default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  monday date := date_trunc('week',now() at time zone 'UTC')::date;
  voter uuid := auth.uid();
begin
  if p_game is null or p_game not in ('battle','race') then raise exception 'Unknown game'; end if;
  if p_pick is not null then
    if voter is null then raise exception 'Sign in required'; end if;
    if p_week is distinct from monday then raise exception 'Poll closed'; end if;
    insert into public.orb_votes(week_start,game,user_id,pick) values (monday,p_game,voter,p_pick)
    on conflict (week_start,game,user_id) do update set pick=excluded.pick;
  end if;
  return (select jsonb_build_object('week',monday,'mine',max(pick) filter(where user_id=voter),
    'counts',jsonb_build_array(count(*) filter(where pick=0),count(*) filter(where pick=1),count(*) filter(where pick=2)))
    from public.orb_votes where week_start=monday and game=p_game);
end;
$$;
revoke all on function public.orb_poll(text,date,integer) from public;
grant execute on function public.orb_poll(text,date,integer) to anon, authenticated;
commit;

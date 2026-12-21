begin;
create function public.orb_first_players(p_days integer) returns jsonb
language plpgsql stable security definer set search_path='' set timezone='UTC' as $$
begin
 if not exists(select from public.orb_admins where member=auth.uid()) then raise exception 'Owner required' using errcode='42501';end if;
 if p_days is null or p_days not in (7,30,90) then raise exception 'Invalid range';end if;
 return (
 with e as materialized (
  select sid,visitor,source,campaign,game,activity,a,b,surface from public.orb_events
  where at_time>=current_date-p_days+1 and at_time>=timestamptz '2026-12-21 22:57:00+00'
 ), sessions as (
  select sid,source,campaign,
   bool_or(game='battle' and activity='start' and a='Crash' and b='Thorn') duel,
   bool_or(game='race' and activity='start' and a='Factorial' and b='Golden Ratio') race,
   bool_or(activity='share') shared
  from e where campaign like 'dp\_%' and surface in ('matchup','library') group by sid,source,campaign
 ), sources as (
  select source,campaign,count(*) visits,count(*) filter(where duel) duels,
   count(*) filter(where race and duel) both_games,count(*) filter(where shared) shares
  from sessions group by source,campaign order by visits desc limit 30
 )
 select jsonb_build_object('players',count(distinct visitor),'starts',count(distinct sid),
 'battle',count(distinct visitor) filter(where game='battle'),'race',count(distinct visitor) filter(where game='race'),
 'sources',(select jsonb_agg(s order by visits desc) from sources s))
 from e where activity='start'
 );
end;
$$;
revoke all on function public.orb_first_players(integer) from public,anon,authenticated;
grant execute on function public.orb_first_players(integer) to authenticated;
commit;

begin;
set local lock_timeout='3s';
-- Legacy browsers lack internal-traffic controls. Keep those events in detailed reports only.
alter table public.orb_events add column screened boolean not null default false,
 add column run_type text check (run_type in ('duel','relay','long','music','race','cup','king','feed'));
create or replace function public.orb_log(batch jsonb)
returns void language plpgsql security definer set search_path='' as $$
declare s uuid;
begin
 if exists(select from public.orb_admins where member=auth.uid()) then return; end if;
 if jsonb_array_length(batch) not between 1 and 20 or octet_length(batch::text)>12000 then raise exception 'Invalid batch';end if;
 s:=(batch->0->>'sid')::uuid;
 if (select count(*) from public.orb_events where sid=s and at_time>now()-interval '1 minute')>150 then return;end if;
 insert into public.orb_events(sid,visitor,game,activity,source,device,surface,a,b,seconds,campaign,screened,run_type)
 select s,visitor,game,activity,source,device,surface,a,b,seconds,campaign,coalesce(screened,false),format from jsonb_to_recordset(batch)
 as x(visitor uuid,game text,activity text,source text,device text,surface text,a text,b text,seconds integer,campaign text,screened boolean,format text);
 if random()<0.01 then
  delete from public.orb_events where at_time<now()-interval '120 days';
 end if;
end;
$$;

create function public.orb_audience(p_game text,p_days integer)
returns jsonb language plpgsql stable security definer set search_path='' set timezone='UTC' as $$
declare since date:=current_date-p_days+1;
begin
 if not exists(select from public.orb_admins where member=auth.uid()) then
  raise exception 'Owner access required' using errcode='42501';
 end if;
 if p_days is null or p_days not in (7,30,90) or p_game is null or p_game not in ('all','battle','race') then
  raise exception 'Invalid filter';
 end if;
 return (
 with users as (
  select created_at,last_sign_in_at from auth.users u
  where last_sign_in_at is not null and deleted_at is null and is_anonymous is not true
   and not exists(select from public.orb_admins where member=u.id)
 ), events as (
  select sid,visitor,game,activity,screened from public.orb_events
  where at_time>=since and activity<>'error' and (p_game='all' or game=p_game)
 ), plays as (
  select * from events where screened and activity='start'
 )
 select jsonb_build_object(
  'users',(select count(*) from users),
  'newUsers',(select count(*) from users where created_at>=since),
  'signedIn',(select count(*) from users where last_sign_in_at>=since),
  'sessions',(select count(distinct sid) from events where screened),
  'playing',(select count(distinct sid) from plays),
  'battle',(select count(distinct sid) from plays where game='battle'),
  'race',(select count(distinct sid) from plays where game='race'),
  'browsers',(select count(distinct visitor) from plays),
  'visitors',(select count(distinct visitor) from events where screened),
  'linked',(select count(distinct sid) from events where screened and visitor is not null),
  'legacy',(select count(distinct sid) from events where not screened))
 );
end;
$$;
revoke all on function public.orb_audience(text,integer) from public,anon,authenticated;
grant execute on function public.orb_audience(text,integer) to authenticated;
-- Matchup and acquisition breakdowns use session counts. Browser retention
-- requires opt-in on both dates. No identifier is returned to the client.
create function public.orb_player_report(p_game text,p_days integer)
returns jsonb language plpgsql stable security definer set search_path='' set timezone='UTC' as $$
declare since date:=current_date-p_days+1;
begin
 if not exists(select from public.orb_admins where member=auth.uid()) then
  raise exception 'Owner access required' using errcode='42501';
 end if;
 if p_days is null or p_days not in (7,30,90) or p_game is null or p_game not in ('all','battle','race') then
  raise exception 'Invalid filter';
 end if;
 return (
 with raw as materialized (
  select *,at_time::date d from public.orb_events where screened
    and at_time>=current_date-119 and (p_game='all' or game=p_game)
 ), e as materialized (select * from raw where d>=since),
 visits as (
  select sid,(array_agg(source order by at_time,source))[1] src,
    (array_agg(device order by at_time,device))[1] device,
    (array_agg(surface order by at_time,surface))[1] entry,
    count(*) filter(where activity='start') starts,
    bool_or(activity='finish' and surface<>'feed') as finished,
    bool_or(activity='skip') skipped, bool_or(activity='error') failed,
    bool_or(activity='feed') watched, bool_or(activity='remix') remixed,
    bool_or(activity='save') saved,bool_or(activity='share') shared,
    bool_or(activity='export') exported,bool_or(activity='publish') published,
    bool_or(activity='vote') voted,bool_or(activity='daily_complete') daily,
    bool_or(activity='start' and game='battle') and bool_or(activity='start' and game='race') crossover
  from e group by sid
 ), split as (
  select kind,label,count(*) visits,count(*) filter(where starts>0) plays,
   count(*) filter(where starts>0 and finished and not skipped) results,
   count(*) filter(where starts>1) repeat,count(*) filter(where failed) errors
  from visits cross join lateral (values ('source',src),('device',device),('entry',entry)) t(kind,label)
  group by kind,label
 ), games as (
  select sid,game,run_type,a,b,bool_or(activity='start') played,bool_or(activity='finish') finished,
   bool_or(activity='skip') skipped,count(*) filter(where activity='start') starts
  from e where activity in ('start','finish','skip') and surface<>'feed'
  group by sid,game,run_type,a,b
 ), formats as (
  select run_type,count(distinct sid) players,sum(starts) starts,
   count(distinct sid) filter(where finished and not skipped) results
  from games where played group by run_type
 ), pairs as (
  select game,a,b,count(*) visits,sum(starts) starts,count(*) filter(where finished and not skipped) results
  from games where played and a is not null and b is not null and run_type in ('duel','race','music')
  group by game,a,b order by count(*) desc,sum(starts) desc,game,a,b limit 12
 ), browsers as (
  select visitor,min(d) first_day,max(d) last_day,
   min(d) filter(where activity='start') first_play,
   max(d) filter(where activity='start') last_play,
   array_agg(distinct d) filter(where activity='start') active_days
  from raw where visitor is not null and activity<>'error' group by visitor
 ), retention as (
  select n,count(*) filter(where first_play>=since and first_play+n<current_date) eligible,
   count(*) filter(where first_play>=since and first_play+n<current_date and first_play+n=any(active_days)) retained
  from (values(1),(7),(30)) t(n) left join browsers on true group by n
 ), daily as (
  select d,count(distinct sid) visits,count(distinct sid) filter(where activity='start') plays,
   count(distinct visitor) browsers,count(distinct visitor) filter(where activity='start') active
  from e group by d
 )
 select jsonb_build_object('today',current_date,
 'usage',(select jsonb_build_object('sessions',count(*),'played',count(*) filter(where starts>0),
  'results',count(*) filter(where starts>0 and finished and not skipped),
  'repeat',count(*) filter(where starts>1),'skip',count(*) filter(where skipped and starts>0),
  'errors',count(*) filter(where failed),'saved',count(*) filter(where saved),'shared',count(*) filter(where shared),
  'export',count(*) filter(where exported),'published',count(*) filter(where published),
  'voted',count(*) filter(where voted),'daily',count(*) filter(where daily),
  'feed',count(*) filter(where watched),'remix',count(*) filter(where watched and remixed),
  'cross',count(*) filter(where crossover)) from visits),
 'reach',(select jsonb_build_object('visitors',count(*) filter(where last_day>=since),
  'new',count(*) filter(where first_day>=since),'returning',count(*) filter(where last_day>=since and first_day<last_day),
  'today',count(*) filter(where last_play=current_date),'week',count(*) filter(where last_play>=current_date-6),
  'month',count(*) filter(where last_play>=current_date-29)) from browsers),
 'seconds',(select round(avg(seconds),1) from e where activity='feed_end'),
 'retention',(select jsonb_agg(r order by n) from retention r),
 'breakdowns',(select jsonb_agg(s order by visits desc,label) from split s),
 'timeline',(select jsonb_agg(t order by d) from daily t),
 'formats',(select jsonb_agg(f order by starts desc) from formats f),
 'pairs',(select jsonb_agg(p order by visits desc,starts desc) from pairs p))
 );
end;
$$;
revoke all on function public.orb_player_report(text,integer) from public,anon,authenticated;
grant execute on function public.orb_player_report(text,integer) to authenticated;
commit;

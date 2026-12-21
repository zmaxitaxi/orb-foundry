begin;
set local lock_timeout='3s';
-- Keep the existing consent and ingestion path. Extend its two allowlists.
alter table public.orb_events
 drop constraint orb_events_surface_check,
 add constraint orb_events_surface_check check(surface in ('studio','feed','community','matchup','daily','rankings','library')),
 drop constraint orb_events_activity_check,
 add constraint orb_events_activity_check check(activity in ('open','select','start','finish','skip','replay','save','export','share','publish','vote','signin','feed','swipe','feed_end','remix','like','feedback','error','daily_complete','invite','reminder','youtube_out'));
create or replace function public.orb_growth(p_game text,p_days integer)
returns jsonb language plpgsql stable security definer set search_path='' set timezone='UTC' as $$
declare since date:=current_date-p_days+1;
begin
 if not exists(select from public.orb_admins where member=auth.uid()) then raise exception 'Owner required' using errcode='42501';end if;
 if p_days is null or p_days not in (7,30,90) or p_game is null or p_game not in ('battle','race','all') then raise exception 'Invalid filter';end if;
 return (
 with raw as materialized (
  select at_time::date d,at_time,sid,visitor,activity,source,surface,device,game,campaign
  from public.orb_events where at_time>=current_date-119 and activity<>'error'
   and (p_game='all' or (game=p_game and surface<>'library' and not (campaign is not distinct from 'profile' and activity='open' and surface='matchup')))
 ), visits as materialized (
  select sid,bool_or(visitor is not null) opted,bool_or(activity in ('feed','start')) played,
   bool_or(activity='finish') result,bool_or(activity='save') saved,bool_or(activity in ('share','invite')) shared,
   bool_or(activity='daily_complete') completed,bool_or(activity='invite') invited,bool_or(activity='reminder') reminded,
   bool_or(campaign='daily_calendar' and source='shared') calendar,
   bool_or(activity='youtube_out') outbound,bool_or(source='shared' and campaign='daily_invite') referred,
   bool_or(surface='daily') daily, bool_or(activity in ('feed','start') and source='shared' and campaign='daily_invite') converted
  from raw where d>=since group by sid
 ), firsts as materialized (
  select distinct on (visitor) visitor,d first_day,source,surface,device,game,
    case when source='youtube' and campaign~'^[-_A-Za-z0-9]{11}$' then campaign when source='youtube' then 'Profile or other' end video
  from raw where visitor is not null order by visitor,at_time,(activity='open') desc,source,surface,game,campaign
 ), days as materialized (
  select visitor,d,first_day,bool_or(activity in ('start','feed')) played,
    bool_or(activity='save') saved,bool_or(activity='finish') reached,bool_or(surface='daily') daily,
    bool_or(surface='feed') watched,bool_or(activity in ('share','invite')) shared,
    (array_agg(surface order by at_time,(activity='open') desc,surface))[1] entry
  from raw join (select visitor,first_day from firsts) f using(visitor) where d>=since group by visitor,d,first_day
 ), people as materialized (
  select visitor,first_day,bool_or(d=first_day+1) d1,bool_or(d=first_day+7) d7,bool_or(d=first_day+30) d30,
   bool_or(played and d=first_day) played,bool_or(saved and d=first_day) saved,bool_or(reached and d=first_day) reached,
   bool_or(daily and d=first_day) daily,bool_or(watched and d=first_day) watched,bool_or(shared and d=first_day) shared
  from days where first_day>=since group by visitor,first_day
 ), segments as (
  select p.*,s.kind,s.label from people p join firsts f using(visitor,first_day)
  cross join lateral (values ('total','All'),('week',date_trunc('week',first_day::timestamp)::date::text),
    ('source',f.source),('entry',f.surface),('device',f.device),('game',f.game),('video',f.video),
    ('action',case when p.played then 'Played' else 'No play' end),('action',case when p.reached then 'Reached result' end),
    ('action',case when p.watched then 'Used feed' end),('action',case when p.daily then 'Opened daily' end),
    ('action',case when p.shared then 'Shared' end),('action',case when p.saved then 'Saved' end)) s(kind,label)
  where s.label is not null
 ), cohorts as (
  select kind,label,count(*) n,
   count(*) filter(where first_day+1<current_date) n1,count(*) filter(where first_day+1<current_date and d1) r1,
   count(*) filter(where first_day+7<current_date) n7,count(*) filter(where first_day+7<current_date and d7) r7,
   count(*) filter(where first_day+30<current_date) n30,count(*) filter(where first_day+30<current_date and d30) r30
  from segments group by kind,label
 ), volume as (
  select d,count(distinct sid) sessions,count(distinct sid) filter(where activity in ('feed','start')) playing,
   count(distinct sid) filter(where source='youtube') youtube
  from raw where d>=since group by d
 ), trend as (
  select d,count(*) filter(where d=first_day) fresh,count(*) filter(where d>first_day) returning_count,
   count(*) filter(where played and d>first_day) replaying from days group by d
 ), destinations as (
  select entry,count(*) visits,count(*) filter(where played) plays from days where d>first_day group by entry
 ), weeks as (
  select count(distinct sid) filter(where d>=current_date-7) recent,count(distinct sid) filter(where d<current_date-7) prior
  from raw where d>=current_date-14 and d<current_date
 )
 select jsonb_build_object(
  'today',current_date,'weeks',(select to_jsonb(w) from weeks w),
  'trend',(select jsonb_agg(t order by d) from (select * from volume left join trend using(d)) t),
  'cohorts',(select jsonb_agg(c order by n desc,label) from cohorts c),
  'returns',(select jsonb_agg(t order by visits desc,entry) from destinations t),
  'browsers',(select count(distinct visitor) from days),
  'returning',(select count(distinct visitor) from days where d>first_day),
  'sessions',(select jsonb_build_object('total',count(*),'opted',count(*) filter(where opted),'played',count(*) filter(where played),
   'results',count(*) filter(where played and result),'saved',count(*) filter(where saved),'shared',count(*) filter(where shared),
   'daily',count(*) filter(where daily),'completed',count(*) filter(where completed),'invited',count(*) filter(where invited),
   'reminded',count(*) filter(where reminded),'outbound',count(*) filter(where outbound),
   'calendar',count(*) filter(where calendar),'referred',count(*) filter(where referred),'converted',count(*) filter(where converted)) from visits)
 ));
end;
$$;
revoke all on function public.orb_growth(text,integer) from public,anon,authenticated;
grant execute on function public.orb_growth(text,integer) to authenticated;
commit;

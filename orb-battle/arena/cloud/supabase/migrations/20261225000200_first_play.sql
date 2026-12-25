begin;
set local lock_timeout='3s';
-- Keep old visits for audit. They predate consistent owner and preview checks.
alter table public.orb_events
 add column member_session boolean not null default false,
 add column first_play_seconds integer check(first_play_seconds between 0 and 3600),
 add column quick boolean not null default false,
 drop constraint orb_events_activity_check,
 add constraint orb_events_activity_check check(activity in ('open','engage','select','start','finish','skip','replay','save','export','share','publish','vote','signin','feed','swipe','feed_end','remix','like','feedback','error','daily_complete','invite','reminder','youtube_out'));
update public.orb_events set screened=false where screened;

-- A tab may have sent guest events just before OAuth. Disqualify that visit
-- on a confirmed owner login and guard against late pagehide requests.
create table public.orb_excluded_visits(sid uuid primary key, until_at timestamptz not null);
alter table public.orb_excluded_visits enable row level security;
revoke all on public.orb_excluded_visits from public,anon,authenticated;

create function public.orb_screen_visit(p_sid uuid) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 if not public.orb_dashboard_access() then return false; end if;
 if p_sid is not null then
  perform pg_advisory_xact_lock(hashtextextended(p_sid::text,0));
  insert into public.orb_excluded_visits values(p_sid,now()+interval '30 minutes')
   on conflict(sid) do update set until_at=excluded.until_at;
  update public.orb_events set screened=false where sid=p_sid and screened;
 end if;
 delete from public.orb_excluded_visits where until_at<now();
 return true;
end;
$$;
revoke all on function public.orb_screen_visit(uuid) from public,anon,authenticated;
grant execute on function public.orb_screen_visit(uuid) to authenticated;

create or replace function public.orb_log(batch jsonb)
returns void language plpgsql security definer set search_path='' as $$
declare
 s uuid;
 actor uuid:=auth.uid();
 headers jsonb:=nullif(current_setting('request.headers',true),'')::jsonb;
 is_member boolean;
begin
 -- Browser origin and bot hints reduce accidental traffic. Neither grants access.
 if headers is not null and (headers->>'origin' is distinct from 'https://orb-battle-ground.vercel.app'
    or headers->>'user-agent' ~* '(headlesschrome|phantomjs|playwright|puppeteer|codex|gptbot|chatgpt-user|bot[/ ;]|crawler|spider|lighthouse)') then return; end if;
 if batch is null or jsonb_array_length(batch) not between 1 and 20 or octet_length(batch::text)>12000 then
  raise exception 'Invalid batch';
 end if;
 s:=(batch->0->>'sid')::uuid;
 if s is null or exists(select from jsonb_array_elements(batch) as e
   where e->>'sid' is distinct from s::text or e->>'v' is distinct from '2'
    or e->'screened' is distinct from 'true'::jsonb) then return;end if;
 if public.orb_dashboard_access() then perform public.orb_screen_visit(s);return;end if;
 perform pg_advisory_xact_lock(hashtextextended(s::text,0));
 if exists(select from public.orb_excluded_visits where sid=s and until_at>now()) then return; end if;
 if (select count(*) from public.orb_events where sid=s and at_time>now()-interval '1 minute')>150 then return;end if;
 is_member:=actor is not null and exists(select from auth.users where id=actor and deleted_at is null
   and last_sign_in_at is not null and is_anonymous is not true);
 insert into public.orb_events(sid,visitor,game,activity,source,device,surface,a,b,seconds,campaign,screened,run_type,member_session,first_play_seconds,quick)
 select s,visitor,game,activity,source,device,surface,a,b,seconds,campaign,true,format,is_member,
  case when activity='start' and surface<>'feed' then wait_seconds end,activity='start' and coalesce(quick,false)
 from jsonb_to_recordset(batch) as x(visitor uuid,game text,activity text,source text,device text,surface text,
  a text,b text,seconds integer,campaign text,format text,wait_seconds integer,quick boolean);
 if random()<0.01 then
  delete from public.orb_events where at_time<now()-interval '120 days';
  delete from public.orb_excluded_visits where until_at<now();
 end if;
end;
$$;

create or replace function public.orb_audience(p_game text,p_days integer)
returns jsonb language plpgsql stable security definer set search_path='' set timezone='UTC' as $$
declare since date:=current_date-p_days+1;
begin
 if not public.orb_dashboard_access() then
  raise exception 'Owner access required' using errcode='42501';
 end if;
 if p_days is null or p_days not in (7,30,90) or p_game is null or p_game not in ('all','battle','race') then
  raise exception 'Invalid filter';
 end if;
 return (
 with users as (
  select id,created_at,last_sign_in_at from auth.users u
  where last_sign_in_at is not null and deleted_at is null and is_anonymous is not true
   and not exists(select from public.orb_admins where member=u.id)
 ), participation as (
  select user_id from public.orb_replays where created_at>=since and (p_game='all' or game=p_game)
  union select user_id from public.orb_daily_completions where played_on between since and current_date and (p_game='all' or game=p_game)
 ), events as materialized (
  select sid,visitor,game,activity,screened,member_session,device,first_play_seconds,quick,
   activity='start' and surface<>'feed' as started
  from public.orb_events where at_time>=since and activity<>'error' and (p_game='all' or game=p_game)
 ), visits as (
  select sid,bool_or(started) played,bool_or(activity='engage') engaged,
   bool_or(member_session and started) member_play,bool_or(device='mobile') mobile,
   bool_or(quick and started) instant,min(first_play_seconds) seconds
  from events where screened group by sid
 )
 select jsonb_build_object(
  'users',(select count(*) from users),
  'newUsers',(select count(*) from users where created_at>=since),
  'signedIn',(select count(*) from users where last_sign_in_at>=since),
  'participants',(select count(*) from users join participation on id=user_id),
  'sessions',count(*),'playing',count(*) filter(where played),
  'memberPlays',count(*) filter(where member_play),
  'quiet',count(*) filter(where not engaged and not played),
  'mobile',count(*) filter(where mobile),'mobilePlays',count(*) filter(where mobile and played),
  'quick',count(*) filter(where instant),
  'medianSeconds',percentile_disc(0.5) within group(order by seconds),
  'battle',(select count(distinct sid) from events where screened and started and game='battle'),
  'race',(select count(distinct sid) from events where screened and started and game='race'),
  'browsers',(select count(distinct visitor) from events where screened and started),
  'visitors',(select count(distinct visitor) from events where screened),
  'linked',(select count(distinct sid) from events where screened and visitor is not null),
  'legacy',(select count(distinct sid) from events where not screened)
 ) from visits
 );
end;
$$;

-- Use the same screened population for the older report tabs. CREATE OR REPLACE
-- retains their existing grants and each body independently checks ownership.
create or replace function public.orb_insights(p_game text,p_days integer)
returns jsonb language plpgsql stable security definer set search_path='' set timezone='UTC' as $$
declare first_day date:=current_date-p_days+1;
begin
 if not exists(select from public.orb_admins where member=auth.uid()) then raise exception 'Owner access required' using errcode='42501';end if;
 if p_days not in (7,30,90) or p_game not in ('all','battle','race') then raise exception 'Invalid filter';end if;
 return (
 with e as materialized (select * from public.orb_events where screened and at_time>=first_day and (game=p_game or p_game='all')),
 sessions as (select sid,bool_or(activity='start' and surface<>'feed') played,bool_or(activity='finish' and surface<>'feed') finished,
 count(*) filter(where activity='finish' and surface<>'feed') as finishes,extract(epoch from max(at_time)-min(at_time)) as duration from e group by sid),
 daily as (select at_time::date as day,count(distinct sid) visits,count(*) filter(where activity='finish' and surface<>'feed' and game='battle') battle,
 count(*) filter(where activity='finish' and surface<>'feed' and game='race') race from e group by 1),
 cohort as (select visitor,min(at_time::date) d from public.orb_events where screened and visitor is not null and (game=p_game or p_game='all') group by 1),
 retained as (select c.visitor,c.d,bool_or(e.at_time::date=d+1) d1,bool_or(e.at_time::date=d+7) d7 from cohort c join e using(visitor) where d>=first_day group by c.visitor,c.d)
 select jsonb_build_object(
 'sessions',(select count(*) from sessions),'active',(select count(*) from sessions where finished),
 'played',(select count(*) from sessions where played),'repeat',(select count(*) from sessions where finishes>1),
 'duration',(select round(avg(duration)) from sessions),
 'accounts',(select count(*) from auth.users where id not in (select member from public.orb_admins) and deleted_at is null and last_sign_in_at is not null and is_anonymous is not true),'newAccounts',(select count(*) from auth.users where created_at>=first_day and id not in (select member from public.orb_admins) and deleted_at is null and last_sign_in_at is not null and is_anonymous is not true),
 'events',(select jsonb_object_agg(activity,n) from (select activity,count(*) n from e group by 1) a),
 'daily',(select jsonb_agg(t order by day) from daily t),
 'sources',(select jsonb_agg(t) from (select source,campaign,count(distinct sid) sessions,count(distinct sid) filter(where activity='finish' and surface<>'feed') active from e group by 1,2 order by 3 desc limit 30)t),
 'devices',(select jsonb_object_agg(device,n) from (select device,count(distinct sid) n from e group by device)t),
 'games',(select jsonb_agg(t) from (select game,surface,count(*) filter(where activity='start' and surface<>'feed') starts,count(*) filter(where activity='finish' and surface<>'feed') finishes,
 count(*) filter(where activity='save') saves,count(*) filter(where activity='share') shares,round(avg(seconds) filter(where activity='feed_end'),1) seconds from e group by 1,2)t),
 'orbs',(select jsonb_agg(t) from (select name,count(*) starts from e cross join lateral unnest(array[a,b]) name where name is not null and activity='start' and surface<>'feed' group by 1 order by 2 desc limit 15)t),
 'pairs',(select jsonb_agg(t) from (select a,b,game,count(*) filter(where activity='start' and surface<>'feed') starts,count(*) filter(where activity='finish' and surface<>'feed') finishes,count(*) filter(where activity='replay') replays,count(*) filter(where activity='remix') remixes from e where a is not null and b is not null group by 1,2,3 having count(*) filter(where activity='start' and surface<>'feed')>0 order by 4 desc limit 20)t),
 'feedback',(select jsonb_agg(t) from (select submitted,game,category,message from public.orb_feedback where submitted>=first_day and (game=p_game or p_game='all') order by submitted desc limit 100)t),
 'retention',(select jsonb_build_array(count(*) filter(where d<current_date and d1),count(*) filter(where d<current_date),count(*) filter(where d<=current_date-7 and d7),count(*) filter(where d<=current_date-7)) from retained),
 'posts',(select count(*) from public.orb_posts where user_id not in (select member from public.orb_admins) and user_id is not null and created_at>=first_day and (game=p_game or p_game='all')),
 'votes',(select count(*) from public.orb_votes where user_id not in (select member from public.orb_admins) and week_start>=first_day and (game=p_game or p_game='all')),
 'saves',(select count(*) from public.orb_replays where user_id not in (select member from public.orb_admins) and created_at>=first_day and (game=p_game or p_game='all'))
 ));
end;
$$;

create or replace function public.orb_growth(p_game text,p_days integer)
returns jsonb language plpgsql stable security definer set search_path='' set timezone='UTC' as $$
declare since date:=current_date-p_days+1;
begin
 if not exists(select from public.orb_admins where member=auth.uid()) then raise exception 'Owner required' using errcode='42501';end if;
 if p_days is null or p_days not in (7,30,90) or p_game is null or p_game not in ('battle','race','all') then raise exception 'Invalid filter';end if;
 return (
 with raw as materialized (
  select at_time::date d,at_time,sid,visitor,activity,source,surface,device,game,campaign
  from public.orb_events where screened and at_time>=current_date-119 and activity<>'error'
   and (p_game='all' or (game=p_game and surface<>'library' and not (campaign is not distinct from 'profile' and activity='open' and surface='matchup')))
 ), visits as materialized (
  select sid,bool_or(visitor is not null) opted,bool_or(activity='start' and surface<>'feed') played,
   bool_or(activity='finish' and surface<>'feed') result,bool_or(activity='save') saved,bool_or(activity in ('share','invite')) shared,
   bool_or(activity='daily_complete') completed,bool_or(activity='invite') invited,bool_or(activity='reminder') reminded,
   bool_or(campaign='daily_calendar' and source='shared') calendar,
   bool_or(activity='youtube_out') outbound,bool_or(source='shared' and campaign='daily_invite') referred,
   bool_or(surface='daily') daily, bool_or(activity='start' and surface<>'feed' and source='shared' and campaign='daily_invite') converted
  from raw where d>=since group by sid
 ), firsts as materialized (
  select distinct on (visitor) visitor,d first_day,source,surface,device,game,
    case when source='youtube' and campaign~'^[-_A-Za-z0-9]{11}$' then campaign when source='youtube' then 'Profile or other' end video
  from raw where visitor is not null order by visitor,at_time,(activity='open') desc,source,surface,game,campaign
 ), days as materialized (
  select visitor,d,first_day,bool_or(activity='start' and surface<>'feed') played,
    bool_or(activity='save') saved,bool_or(activity='finish' and surface<>'feed') reached,bool_or(surface='daily') daily,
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
  select d,count(distinct sid) sessions,count(distinct sid) filter(where activity='start' and surface<>'feed') playing,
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

create or replace function public.orb_first_players(p_days integer) returns jsonb
language plpgsql stable security definer set search_path='' set timezone='UTC' as $$
begin
 if not exists(select from public.orb_admins where member=auth.uid()) then raise exception 'Owner required' using errcode='42501';end if;
 if p_days is null or p_days not in (7,30,90) then raise exception 'Invalid range';end if;
 return (
 with e as materialized (
  select sid,visitor,source,campaign,game,activity,a,b,surface from public.orb_events where screened and at_time>=current_date-p_days+1 and at_time>=timestamptz '2026-12-21 22:57:00+00'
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

create or replace function public.orb_youtube_visits(p_days integer,p_game text default 'all')
returns jsonb language plpgsql stable security definer set search_path='' set timezone='UTC' as $$
begin
 if not exists(select from public.orb_admins where member=auth.uid()) then raise exception 'Owner required' using errcode='42501'; end if;
 if p_days not in (7,30,90) or p_game not in ('all','battle','race') or p_days is null or p_game is null then raise exception 'Invalid filter'; end if;
 return (
 with raw as materialized (
  select sid,game,activity,surface,campaign,at_time from public.orb_events where screened and surface<>'feed' and source='youtube' and at_time>=current_date-p_days+1
 ), e as materialized (
  select sid,activity,surface,campaign,at_time from raw
  where p_game='all' or (game=p_game and campaign is distinct from 'profile') or
    (campaign='profile' and sid in (select sid from raw where game=p_game and campaign is distinct from 'profile'))
 ), attributed as (
  select * from e
  union all
  select x.sid,x.activity,x.surface,'profile',x.at_time from e x
  join (select sid,min(at_time) as first_visit from e where campaign='profile' and activity='open' group by sid) h
  on x.sid=h.sid and x.at_time>=h.first_visit
  where x.campaign is distinct from 'profile'
 ), groups as (
  select sid,campaign,grouping(campaign) as overall,
    bool_or(activity='open') as landed,
    bool_or(activity='start') as played,
    bool_or(activity='finish') as finished,
    bool_or(activity='save') as saved
  from attributed group by grouping sets ((sid,campaign),(sid))
 ), totals as (
  select overall,campaign,count(*) as visits,count(*) filter(where played) as plays,
   count(*) filter(where finished and played) as results,count(*) filter(where saved) as saves
  from groups where landed group by overall,campaign
 )
 select jsonb_build_object('total',(select to_jsonb(t) from totals t where overall=1),
  'campaigns',coalesce((select jsonb_agg(t order by visits desc) from (select * from totals where overall=0 order by visits desc limit 200)t),'[]'::jsonb))
 );
end;
$$;

commit;

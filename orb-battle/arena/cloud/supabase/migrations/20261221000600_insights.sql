begin;
create table public.orb_admins(member uuid primary key references auth.users(id) on delete cascade);
create table public.orb_events(
 at_time timestamptz not null default now(),
 sid uuid not null, visitor uuid, game text not null check(game in ('battle','race')),
 activity text not null check(activity in ('open','select','start','finish','skip','replay','save','export','share','publish','vote','signin','feed','swipe','feed_end','remix','like','feedback','error')),
 source text not null check(source in ('direct','youtube','instagram','reddit','tiktok','discord','shared','other')),
 device text not null check(device in ('mobile','desktop')),
 surface text not null check(surface in ('studio','feed','community','matchup')),
 a text check(a ~ '^[A-Za-z0-9 ]{1,32}$'), b text check(b ~ '^[A-Za-z0-9 ]{1,32}$'),
 seconds integer check(seconds between 0 and 3600), campaign text check(campaign ~ '^[a-zA-Z0-9_-]{1,48}$')
);
create index orb_event_window on public.orb_events(at_time);
create index orb_session_time on public.orb_events(sid,at_time);
create table public.orb_feedback(
 submitted timestamptz not null default now(), game text not null check(game in ('battle','race')),
 sid uuid not null, category text not null check(category in ('Bug','Suggestion','Orb idea','Other')),
 message text not null check(char_length(trim(message)) between 3 and 500)
);
alter table public.orb_events enable row level security;
alter table public.orb_feedback enable row level security;
alter table public.orb_admins enable row level security;
revoke all on public.orb_events, public.orb_admins, public.orb_feedback from public,anon,authenticated;

create function public.orb_log(batch jsonb)
returns void language plpgsql security definer set search_path='' as $$
declare s uuid;
begin
 if jsonb_array_length(batch) not between 1 and 20 or octet_length(batch::text)>12000 then raise exception 'Invalid batch';end if;
 s:=(batch->0->>'sid')::uuid;
 if (select count(*) from public.orb_events where sid=s and at_time>now()-interval '1 minute')>150 then return;end if;
 insert into public.orb_events(sid,visitor,game,activity,source,device,surface,a,b,seconds,campaign)
 select s,visitor,game,activity,source,device,surface,a,b,seconds,campaign from jsonb_to_recordset(batch)
 as x(visitor uuid,game text,activity text,source text,device text,surface text,a text,b text,seconds integer,campaign text);
 if random()<0.01 then
  delete from public.orb_events where at_time<now()-interval '120 days';
 end if;
end;
$$;
create function public.orb_send_feedback(p_game text,p_session uuid,p_category text,p_message text)
returns void language plpgsql security definer set search_path='' as $$
begin
 if (select count(*) from public.orb_feedback where sid=p_session and submitted>now()-interval '1 hour')>=5 then raise exception 'Limit reached';end if;
 insert into public.orb_feedback(game,sid,category,message) values(p_game,p_session,p_category,trim(p_message));
 delete from public.orb_feedback where submitted<now()-interval '90 days';
end;
$$;
create function public.orb_insights(p_game text,p_days integer)
returns jsonb language plpgsql stable security definer set search_path='' set timezone='UTC' as $$
declare first_day date:=current_date-p_days+1;
begin
 if not exists(select from public.orb_admins where member=auth.uid()) then raise exception 'Owner access required' using errcode='42501';end if;
 if p_days not in (7,30,90) or p_game not in ('all','battle','race') then raise exception 'Invalid filter';end if;
 return (
 with e as materialized (select * from public.orb_events where at_time>=first_day and (game=p_game or p_game='all')),
 sessions as (select sid,bool_or(activity in ('start','feed')) played,bool_or(activity='finish') finished,
 count(*) filter(where activity='finish') as finishes,extract(epoch from max(at_time)-min(at_time)) as duration from e group by sid),
 daily as (select at_time::date as day,count(distinct sid) visits,count(*) filter(where activity='finish' and game='battle') battle,
 count(*) filter(where activity='finish' and game='race') race from e group by 1),
 cohort as (select visitor,min(at_time::date) d from public.orb_events where visitor is not null and (game=p_game or p_game='all') group by 1),
 retained as (select c.visitor,c.d,bool_or(e.at_time::date=d+1) d1,bool_or(e.at_time::date=d+7) d7 from cohort c join e using(visitor) where d>=first_day group by c.visitor,c.d)
 select jsonb_build_object(
 'sessions',(select count(*) from sessions),'active',(select count(*) from sessions where finished),
 'played',(select count(*) from sessions where played),'repeat',(select count(*) from sessions where finishes>1),
 'duration',(select round(avg(duration)) from sessions),
 'accounts',(select count(*) from auth.users),'newAccounts',(select count(*) from auth.users where created_at>=first_day),
 'events',(select jsonb_object_agg(activity,n) from (select activity,count(*) n from e group by 1) a),
 'daily',(select jsonb_agg(t order by day) from daily t),
 'sources',(select jsonb_agg(t) from (select source,campaign,count(distinct sid) sessions,count(distinct sid) filter(where activity='finish') active from e group by 1,2 order by 3 desc limit 30)t),
 'devices',(select jsonb_object_agg(device,n) from (select device,count(distinct sid) n from e group by device)t),
 'games',(select jsonb_agg(t) from (select game,surface,count(*) filter(where activity in ('start','feed')) starts,count(*) filter(where activity='finish') finishes,
 count(*) filter(where activity='save') saves,count(*) filter(where activity='share') shares,round(avg(seconds) filter(where activity='feed_end'),1) seconds from e group by 1,2)t),
 'orbs',(select jsonb_agg(t) from (select name,count(*) starts from e cross join lateral unnest(array[a,b]) name where name is not null and activity in ('start','feed') group by 1 order by 2 desc limit 15)t),
 'pairs',(select jsonb_agg(t) from (select a,b,game,count(*) filter(where activity in ('start','feed')) starts,count(*) filter(where activity='finish') finishes,count(*) filter(where activity='replay') replays,count(*) filter(where activity='remix') remixes from e where a is not null and b is not null group by 1,2,3 having count(*) filter(where activity in ('start','feed'))>0 order by 4 desc limit 20)t),
 'feedback',(select jsonb_agg(t) from (select submitted,game,category,message from public.orb_feedback where submitted>=first_day and (game=p_game or p_game='all') order by submitted desc limit 100)t),
 'retention',(select jsonb_build_array(count(*) filter(where d<current_date and d1),count(*) filter(where d<current_date),count(*) filter(where d<=current_date-7 and d7),count(*) filter(where d<=current_date-7)) from retained),
 'posts',(select count(*) from public.orb_posts where user_id is not null and created_at>=first_day and (game=p_game or p_game='all')),
 'votes',(select count(*) from public.orb_votes where week_start>=first_day and (game=p_game or p_game='all')),
 'saves',(select count(*) from public.orb_replays where created_at>=first_day and (game=p_game or p_game='all'))
 ));
end;
$$;
revoke all on function public.orb_log(jsonb),public.orb_send_feedback(text,uuid,text,text),public.orb_insights(text,integer) from public,anon,authenticated;
grant execute on function public.orb_log(jsonb),public.orb_send_feedback(text,uuid,text,text) to anon,authenticated;
grant execute on function public.orb_insights(text,integer) to authenticated;
commit;

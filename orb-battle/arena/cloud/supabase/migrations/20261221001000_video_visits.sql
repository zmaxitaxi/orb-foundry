begin;
create index orb_youtube_events on public.orb_events(at_time,sid) where source='youtube';
create function public.orb_youtube_visits(p_days integer,p_game text default 'all')
returns jsonb language plpgsql stable security definer set search_path='' set timezone='UTC' as $$
begin
 if not exists(select from public.orb_admins where member=auth.uid()) then raise exception 'Owner required' using errcode='42501'; end if;
 if p_days not in (7,30,90) or p_game not in ('all','battle','race') or p_days is null or p_game is null then raise exception 'Invalid filter'; end if;
 return (
 with raw as materialized (
  select sid,game,activity,surface,campaign,at_time from public.orb_events
  where source='youtube' and at_time>=current_date-p_days+1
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
    bool_or(activity in ('start','feed')) as played,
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
revoke all on function public.orb_youtube_visits(integer,text) from public,anon,authenticated;
grant execute on function public.orb_youtube_visits(integer,text) to authenticated;
commit;

begin;
create table public.orb_video_index(
 singleton boolean primary key default true check(singleton),
 synced timestamptz not null default now(),
 entries jsonb not null check(jsonb_typeof(entries)='array' and jsonb_array_length(entries)<=50 and octet_length(entries::text)<=100000)
);
alter table public.orb_video_index enable row level security;
revoke all on public.orb_video_index from public,anon,authenticated;
create function public.orb_videos() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce((select entries from public.orb_video_index where synced>now()-interval '28 days'),'[]'::jsonb);
$$;
create function public.orb_update_videos(p_entries jsonb) returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select from public.orb_admins where member=auth.uid()) then raise exception 'Owner required' using errcode='42501'; end if;
 perform pg_catalog.pg_advisory_xact_lock(21001000);
 -- Keep likes attached to existing Studio posts. Avoid duplicate imports on refresh.
 with incoming as (
  select distinct v->>'game' game, (select jsonb_object_agg(key,value) from jsonb_each_text(v->'config')) config
  from jsonb_array_elements(p_entries) v
 )
 insert into public.orb_posts(user_id,game,engine_version,config)
 select null,i.game,'arena-e901858',i.config from incoming i
 where not exists(select from public.orb_posts p where p.user_id is null and p.game=i.game
  and (p.config=i.config or (i.game='race' and p.config=(i.config-array['shape','night']))));
 insert into public.orb_video_index(entries) values(p_entries)
 on conflict(singleton) do update set entries=excluded.entries,synced=now();
end;
$$;
revoke all on function public.orb_videos(),public.orb_update_videos(jsonb) from public,anon,authenticated;
grant execute on function public.orb_videos() to anon,authenticated;
grant execute on function public.orb_update_videos(jsonb) to authenticated;
commit;

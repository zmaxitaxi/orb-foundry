begin;
-- No account IDs, auth metadata or private display names in public responses.
create table public.orb_creators(
 public_id text primary key default gen_random_uuid()::text,
 owner uuid unique references auth.users(id) on delete cascade,
 handle text not null unique check(handle ~ '^[a-z][a-z0-9_]{2,19}$'),
 battle_icon text not null default 'Dusk' check(battle_icon in ('Dusk','Zenith','Ember','Arc','Halo','Mist','Foil','Thorn')),
 race_icon text not null default 'Bolt' check(race_icon in ('Bolt','Flare','Fibonacci','Golden Ratio','Drill','Prism','Echo','Dice')),
 listed boolean not null default true,
 check ((owner is null) = (public_id='studio'))
);
insert into public.orb_creators(public_id,handle) values ('studio','orb_studio');
create table public.orb_follows(
 member uuid references auth.users(id) on delete cascade,
 creator text references public.orb_creators(public_id) on delete cascade,
 primary key(member,creator)
);
create index orb_audience on public.orb_follows(creator);
alter table public.orb_creators enable row level security;
alter table public.orb_follows enable row level security;
revoke all on public.orb_creators,public.orb_follows from public,anon,authenticated;

create function public.orb_edit_creator(p_handle text,p_battle text,p_race text,p_listed boolean)
returns text language plpgsql security definer set search_path='' as $$
declare ref text;
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 if lower(trim(p_handle)) in ('admin','orb_studio','orbstudio','moderator','support','official','studio') then raise exception 'Reserved handle'; end if;
 insert into public.orb_creators(owner,handle,battle_icon,race_icon,listed)
 values(auth.uid(),lower(trim(p_handle)),p_battle,p_race,p_listed)
 on conflict(owner) do update set handle=excluded.handle,battle_icon=excluded.battle_icon,race_icon=excluded.race_icon,listed=excluded.listed
 returning public_id into ref;
 return ref;
end;
$$;

create function public.orb_follow(p_ref text,p_want boolean)
returns bigint language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null then raise exception 'Sign in required'; end if;
 if p_want then
  perform 1 from public.orb_creators where public_id=p_ref and listed and owner is distinct from u for share;
  if not found then raise exception 'Creator unavailable'; end if;
  insert into public.orb_follows values(u,p_ref) on conflict do nothing;
 else
  delete from public.orb_follows where member=u and creator=p_ref;
 end if;
 return (select count(*) from public.orb_follows where creator=p_ref);
end;
$$;

create function public.orb_creator(p_ref text,p_game text)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare c public.orb_creators; u uuid:=auth.uid(); own boolean; stats jsonb;
begin
 if p_ref='me' then
  if u is null then return null; end if;
  select * into c from public.orb_creators where owner=u;
  c.owner:=u;
 else
  select * into c from public.orb_creators where public_id=p_ref and (listed or owner=u);
  if not found then return null; end if;
 end if;
 own:=coalesce(c.owner=u,false);
 with posts as (
  select id,config from public.orb_posts where user_id is not distinct from c.owner and game=p_game and engine_version='arena-e901858'
 ), names as (
  select coalesce(config->>'a',config->>'racer0') n from posts
  union select coalesce(config->>'b',config->>'racer1') from posts
  union select split_part(x,'.',1) from posts, lateral unnest(string_to_array(concat_ws(',',config->>'q0',config->>'q1'),',')) x
 )
 select jsonb_build_object(
  'posts',(select count(*) from posts),
  'orbs',(select count(*) from names where n<>''),
  'likes',count(*),'recent',count(*) filter(where h.created_at>now()-interval '7 days'),
  'supporters',count(distinct h.user_id)
 ) into stats from posts join public.orb_hearts h on h.post_id=posts.id where h.user_id is distinct from c.owner;
 if own then
  stats:=stats||jsonb_build_object('saved',(select count(*) from public.orb_replays where user_id=u and game=p_game),
   'votes',(select count(*) from public.orb_votes where user_id=u and game=p_game));
 end if;
 return stats||jsonb_build_object('ref',c.public_id,'handle',c.handle,'listed',coalesce(c.listed,false),
  'mine',own,'battle',coalesce(c.battle_icon,'Dusk'),'race',coalesce(c.race_icon,'Bolt'),
  'followers',(select count(*) from public.orb_follows where creator=c.public_id),
  'following',exists(select from public.orb_follows where creator=c.public_id and member=u));
end;
$$;

create function public.orb_directory(p_search text,p_only_following boolean,p_offset integer)
returns table(ref text,handle text,battle text,race text,followers bigint,following boolean)
language sql stable security definer set search_path='' as $$
 select c.public_id,c.handle,c.battle_icon,c.race_icon,count(f.member),coalesce(bool_or(f.member=auth.uid()),false)
 from public.orb_creators c left join public.orb_follows f on f.creator=c.public_id
 where c.listed and strpos(c.handle,lower(left(trim(p_search),20)))>0
 group by c.public_id having not p_only_following or bool_or(f.member=auth.uid())
 order by count(f.member) desc,c.handle limit 13 offset greatest(0,p_offset);
$$;

create function public.orb_feed(p_game text,p_sort text,p_search text,p_offset integer,p_ref text default null)
returns table(id uuid,config jsonb,posted timestamptz,studio boolean,mine boolean,liked boolean,likes bigint,ref text,handle text,avatar text)
language sql stable security definer set search_path='' as $$
 with feed as (
 select p.id,p.config,p.created_at,p.user_id is null as studio,
 coalesce(p.user_id=auth.uid(),false) as mine,
 coalesce(bool_or(h.user_id=auth.uid()),false) as liked,count(h.post_id) as likes,
 count(h.post_id) filter(where h.created_at>now()-interval '7 days') as recent,
 c.public_id,c.handle,case when p_game='race' then c.race_icon else c.battle_icon end as avatar
 from public.orb_posts p left join public.orb_hearts h on h.post_id=p.id
 left join public.orb_creators c on c.listed and p.user_id is not distinct from c.owner
 where p.game=p_game and p.engine_version='arena-e901858'
 and (p_ref is null or c.public_id=p_ref or (p_ref='me' and p.user_id=auth.uid()))
 and (p_sort<>'following' or exists(select from public.orb_follows where member=auth.uid() and creator=c.public_id))
 and strpos(lower(concat_ws(' ',p.config->>'a',p.config->>'b',p.config->>'racer0',p.config->>'racer1',p.config->>'q0',p.config->>'q1')),lower(left(trim(p_search),80)))>0
 group by p.id,c.public_id)
 select f.id,f.config,f.created_at,f.studio,f.mine,f.liked,f.likes,f.public_id,f.handle,f.avatar from feed f
 where (p_sort<>'mine' or f.mine) and (p_sort<>'liked' or f.liked)
 order by case when p_sort='trending' then f.recent end desc,f.created_at desc,f.id
 limit 13 offset greatest(0,p_offset);
$$;
revoke all on function public.orb_edit_creator(text,text,text,boolean), public.orb_follow(text,boolean), public.orb_creator(text,text), public.orb_directory(text,boolean,integer), public.orb_feed(text,text,text,integer,text) from public,anon,authenticated;
grant execute on function public.orb_edit_creator(text,text,text,boolean), public.orb_follow(text,boolean) to authenticated;
grant execute on function public.orb_creator(text,text), public.orb_directory(text,boolean,integer), public.orb_feed(text,text,text,integer,text) to anon,authenticated;
commit;

begin;
-- Public recipes are independent copies. Reuse the allowed-key, shape and seed checks.
create table public.orb_posts (like public.orb_replays including constraints including defaults);
alter table public.orb_posts
 drop column result,
 alter column user_id drop not null,
 add primary key(id),
 add foreign key(user_id) references auth.users(id) on delete cascade,
 add unique(user_id,game,config),
 add check(octet_length(config::text)<=2200);
create index orb_browse on public.orb_posts(game,created_at desc,id);
create table public.orb_hearts (
 post_id uuid references public.orb_posts(id) on delete cascade,
 user_id uuid references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(post_id,user_id)
);
create index orb_my_hearts on public.orb_hearts(user_id);
alter table public.orb_posts enable row level security;
alter table public.orb_hearts enable row level security;
revoke all on public.orb_posts,public.orb_hearts from public,anon,authenticated;

create function public.orb_publish(p_game text,p_config jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid();
 entry uuid;
 names text[]:=string_to_array(case when p_game='race' then 'Fibonacci|Golden Ratio|Double|Square|Factorial|Dice|Bolt|Halo|Drill|Pack|Flare|Grow|Tempo|Fuse|Echo|Magnet|Carry|Saw|Comet|Portal|Frost|Pascal|Prism|Pendulum' else 'Foil|Pack|Halo|Knuckle|Thud|Nectar|Rivet|Zip|Melty|Scope|Dealer|Flare|Maw|Spool|Hiss|Crypt|Toad|Thorn|Coil|Achoo|Flak|Tangle|Pip|Gulp|Skip|Dusk|Hitch|Buzz|Nimbus|Chime|Pop|Buck|Salvo|Grind|Snip|Brine|Lux|Blink|Cling|Anchor|Toot|Floe|Lucky|Mitt|Daub|Bruise|Wisp|Scout|Dart|Auger|Tile|Sprout|Bloom|Seedling|Stack|Chalk|Triad|Plummet|Puff|Gum|Quake|Lance|Null|Doze|Rift|Boom|Prism|Crack|Radish|Pace|Chance|Jitter|Echo|Slice|Twirl|Pixel|Amp|Surge|Curl|Bang|Solo|Inky|Arc|Crust|Loop|Poles|Fuse|Drop|Crash|Bank|Spin|Mason|Buzzcut|Cinder|Tecton|Penny|Knot|Pogo|Nova|Zenith|Dawn|Cubit|Duo|Trio|Sip|Ton|Fury|Nibble|Stitch|Times|Drift|Tick|Ditto|Spot|Centurion|Doodle|Butter|Grove|Mist|Patch|Flint|Doorway|Skitter|Vortex|Bobber|Nacre|Bastion|Molt|Undertow|Vault|Filings|Tether|Parallax|Flush|Taffy|Tilt|Fold|Dune|Rush|Ember|Facet|Atlas|Rollo|Oath|Rime|Sol|Loom|Reef' end,'|');
 k text;
 v text;
begin
 if u is null then raise exception 'Sign in required'; end if;
 -- No captions, URLs, results or profile fields are accepted.
 for k,v in select * from jsonb_each_text(p_config) loop
  if not (case
   when k in ('a','b','racer0','racer1') then v=any(names)
   when k in ('q0','q1') then
    cardinality(string_to_array(v,','))<=11 and not exists(
     select from unnest(string_to_array(v,',')) t(x)
     where split_part(x,'.',1)<>all(names) or x !~ '^[A-Za-z0-9]+[.][0-9]{1,4}([.][0-9]{2,3})?$')
   when k='layers' then v ~ '^[0-9]{1,13}([.][0-9]{1,13}){0,31}$'
   when k='song' then v=any(string_to_array('fx|metamorphosis|countdown|dreams|dust|runaway|clocks|blinding|elise|joy|canon|star|army|smoke|stomp|arcade|king|fifth|cancan','|'))
   when k='course' then v in ('Classic','Sprint','Marathon')
   when k='shape' then v in ('short','wide')
   when k='format' then v in ('teams','relay')
   when k='pool' then v in ('all','arsenal')
   when k='mode' then v in ('race','duel','long','relay')
   else v ~ '^[0-9]{1,10}$' end) then raise exception 'Invalid matchup'; end if;
 end loop;
 perform 1 from auth.users where id=u for update;
 select id into entry from public.orb_posts where user_id=u and game=p_game and config=p_config;
 if found then return entry; end if;
 if (select count(*) from public.orb_posts where user_id=u and created_at>now()-interval '24 hours')>=12 then
  raise exception 'Daily limit reached';
 end if;
 insert into public.orb_posts(user_id,game,engine_version,config)
 values(u,p_game,'arena-e901858',p_config) returning id into entry;
 return entry;
end;
$$;

create function public.orb_react(p_id uuid,p_action text)
returns integer language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null then raise exception 'Sign in required'; end if;
 if p_action='remove' then
  delete from public.orb_posts where user_id=u and id=p_id;
  if not found then raise exception 'Unavailable'; end if;
  return 0;
 elsif p_action='like' then
  insert into public.orb_hearts(post_id,user_id) values(p_id,u) on conflict do nothing;
 elsif p_action='unlike' then
  delete from public.orb_hearts where post_id=p_id and user_id=u;
 else raise exception 'Unknown action'; end if;
 return (select count(*) from public.orb_hearts where post_id=p_id);
end;
$$;

create function public.orb_discover(p_game text,p_sort text,p_search text,p_offset integer)
returns table(id uuid,config jsonb,posted timestamptz,studio boolean,mine boolean,liked boolean,likes bigint)
language sql stable security definer set search_path='' as $$
 with feed as (
 select p.id,p.config,p.created_at,p.user_id is null as studio,
 coalesce(p.user_id=auth.uid(),false) as mine,
 coalesce(bool_or(h.user_id=auth.uid()),false) as liked,count(h.post_id) as likes,
 count(h.post_id) filter(where h.created_at>now()-interval '7 days') as recent
 from public.orb_posts p left join public.orb_hearts h on h.post_id=p.id
 where p.game=p_game and p.engine_version='arena-e901858'
 and strpos(lower(concat_ws(' ',p.config->>'a',p.config->>'b',p.config->>'racer0',p.config->>'racer1',p.config->>'q0',p.config->>'q1')),lower(left(trim(p_search),80)))>0
 group by p.id)
 select f.id,f.config,f.created_at,f.studio,f.mine,f.liked,f.likes from feed f
 where (p_sort<>'mine' or f.mine) and (p_sort<>'liked' or f.liked)
 order by case when p_sort='trending' then f.recent end desc,f.created_at desc,f.id
 limit 13 offset greatest(0,p_offset);
$$;
revoke all on function public.orb_publish(text,jsonb),public.orb_react(uuid,text),public.orb_discover(text,text,text,integer) from public,anon,authenticated;
grant execute on function public.orb_publish(text,jsonb),public.orb_react(uuid,text) to authenticated;
grant execute on function public.orb_discover(text,text,text,integer) to anon,authenticated;

-- Handpicked starters, identified as Studio picks. No user accounts or engagement data.
insert into public.orb_posts(user_id,game,engine_version,config)
select null,'battle','arena-e901858',jsonb_build_object('a',a,'b',b,'seed',seed,'pool','arsenal')||extra::jsonb
from (values
 ('Dusk','Zenith','2601801672','{}'),
 ('Ember','Mist','403','{"mode":"relay","q0":"Cinder.100","q1":"Brine.100"}'),
 ('Arc','Fold','13','{}'),
 ('Foil','Rivet','105','{"mode":"long","format":"teams","q0":"Lance.100","q1":"Scope.100"}'),
 ('Nimbus','Thorn','164','{}'),
 ('Halo','Vortex','128','{}')
) v(a,b,seed,extra);
insert into public.orb_posts(user_id,game,engine_version,config)
select null,'race','arena-e901858',jsonb_build_object('mode','race','racer0',a,'racer1',b,'raceSeed',seed,'course',course,'song',song)
from (values
 ('Fibonacci','Golden Ratio','44','Classic','elise'),
 ('Square','Double','782','Sprint','arcade'),
 ('Bolt','Dice','850','Marathon','metamorphosis'),
 ('Drill','Halo','531','Sprint','stomp'),
 ('Grow','Carry','1725016021','Classic','metamorphosis'),
 ('Flare','Pascal','425','Classic','canon')
) v(a,b,seed,course,song);
commit;

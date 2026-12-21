begin;
-- A snapshot of public creator activity only. No uploaded video, replay,
-- account or supporter identifiers are included in the result.
create or replace function public.orb_rank(p_game text)
returns jsonb language sql stable security definer set search_path='' as $$
 with stats as (
  select c.public_id as ref,c.handle,
   case when p_game='race' then c.race_icon else c.battle_icon end as icon,
   coalesce(c.owner=auth.uid(),false) as mine,
   count(distinct p.id) as posts,count(h.user_id) as likes,
   count(distinct h.user_id) as supporters
  from public.orb_creators c
  left join public.orb_posts p on p.user_id=c.owner
   and p.game=p_game and p.engine_version='arena-e901858'
  left join public.orb_hearts h on h.post_id=p.id and h.user_id<>c.owner
  where c.listed and c.owner is not null and p_game in ('battle','race')
  group by c.public_id
  having count(p.id)>0 or c.owner=auth.uid()
 ), scored as (
  select stats.*,least(posts,5)*5+likes*5+supporters*10 as xp from stats
 ), standings as (
  select scored.*,1+xp/50 as level,
    case when posts>0 then rank() over(order by xp desc) end as place
  from scored
 ), leaders as (
  select * from standings where posts>0 order by xp desc,handle limit 50
 )
 select jsonb_build_object(
  'leaders',coalesce((select jsonb_agg(l order by xp desc,handle) from leaders l),'[]'::jsonb),
  'me',(select to_jsonb(s) from standings s where mine),
  'signedIn',auth.uid() is not null
 );
$$;
revoke all on function public.orb_rank(text) from public;
grant execute on function public.orb_rank(text) to anon,authenticated;
commit;

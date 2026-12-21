begin;

-- Create profiles on the first authenticated visit, without a signup trigger.
create table public.orb_profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  display_name text not null check (
    char_length(display_name) between 1 and 40
    and display_name = btrim(display_name)
    and display_name !~ '[[:cntrl:]]'
  ),
  created_at timestamptz not null default now()
);

-- Preserve URLSearchParams as a flat string map. Reject navigation actions.
create table public.orb_replays (
  user_id uuid default auth.uid() references auth.users(id) on delete cascade,
  id uuid default gen_random_uuid(),
  game text not null check (game in ('battle', 'race')),
  engine_version text not null check (engine_version ~ '^[a-zA-Z0-9._-]{1,80}$'),
  config jsonb not null,
  result text not null check (char_length(btrim(result)) between 1 and 160 and result !~ '[[:cntrl:]]'),
  created_at timestamptz not null default now(),
  primary key (user_id, id),
  constraint flat_config check (
    jsonb_typeof(config) = 'object'
    and octet_length(config::text) <= 16384
    and not jsonb_path_exists(config, '$.* ? (@.type() != "string")')
  ),
  constraint valid_match check ((
    case game
      when 'battle' then
        (config - array['a','b','seed','pool','plain','light','banner','hybrid','mode',
                        'format','size','r0','r1','hp0','hp1','q0','q1']) = '{}'::jsonb
        and coalesce(config->>'mode','duel') in ('duel','relay','long')
        and char_length(btrim(config->>'a')) between 1 and 80
        and char_length(btrim(config->>'b')) between 1 and 80
      when 'race' then
        (config - array['mode','racer0','racer1','shape','course','song',
                        'raceSeed','night','note','layers']) = '{}'::jsonb
        and config->>'mode' = 'race'
        and char_length(btrim(config->>'racer0')) between 1 and 80
        and char_length(btrim(config->>'racer1')) between 1 and 80
    end
  ) is true),
  constraint valid_seed check (
    case when coalesce(config->>'seed', config->>'raceSeed') ~ '^[0-9]{1,10}$'
      then coalesce(config->>'seed', config->>'raceSeed')::bigint <= 4294967295
      else false end
  )
);

create index orb_replay_shelf on public.orb_replays (user_id, game, created_at desc, id desc);

alter table public.orb_profiles enable row level security;
alter table public.orb_replays enable row level security;
revoke all on public.orb_profiles, public.orb_replays from public, anon, authenticated;
grant select, insert (user_id, display_name), update (display_name), delete on public.orb_profiles to authenticated;
grant select, insert (user_id, id, game, engine_version, config, result), delete on public.orb_replays to authenticated;

create policy own_profile on public.orb_profiles for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy own_replays on public.orb_replays for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

commit;

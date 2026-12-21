-- Keep the existing account as the only possible dashboard administrator.
create unique index orb_single_admin on public.orb_admins ((true));

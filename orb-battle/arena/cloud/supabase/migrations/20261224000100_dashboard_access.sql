begin;
-- Only the caller's own membership. No account identifiers or reports.
create function public.orb_dashboard_access() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.orb_admins where member = auth.uid());
$$;
revoke all on function public.orb_dashboard_access() from public, anon, authenticated;
grant execute on function public.orb_dashboard_access() to authenticated;
commit;

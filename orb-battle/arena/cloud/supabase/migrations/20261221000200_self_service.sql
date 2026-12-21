begin;
-- Derive the subject from the authenticated session. There is no caller-selected ID.
create function public.delete_orb_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  delete from auth.users where id = auth.uid();
  if not found then raise exception 'Account not found'; end if;
end;
$$;
revoke all on function public.delete_orb_account() from public, anon;
grant execute on function public.delete_orb_account() to authenticated;
commit;

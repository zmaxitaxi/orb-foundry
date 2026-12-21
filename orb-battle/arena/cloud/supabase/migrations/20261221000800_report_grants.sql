begin;
create table public.orb_report_grants (
 member uuid primary key references public.orb_admins(member) on delete cascade,
 ciphertext text check (length(ciphertext) between 40 and 8192)
);
alter table public.orb_report_grants enable row level security;
revoke all on public.orb_report_grants from public,anon,authenticated;
create function public.orb_report_grant(p_write boolean default false, p_blob text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid := auth.uid();
begin
 if not exists(select from public.orb_admins where member=u) then raise exception 'Owner required' using errcode='42501'; end if;
 if p_write then
  insert into public.orb_report_grants(member,ciphertext) values(u,p_blob)
  on conflict(member) do update set ciphertext=excluded.ciphertext;
 end if;
 return jsonb_build_object('owner',u,'blob',(select ciphertext from public.orb_report_grants where member=u));
end;
$$;
revoke all on function public.orb_report_grant(boolean,text) from public,anon,authenticated;
grant execute on function public.orb_report_grant(boolean,text) to authenticated;
commit;

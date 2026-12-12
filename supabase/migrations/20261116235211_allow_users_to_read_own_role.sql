
drop policy if exists "Users read own admin role" on public.user_roles;
create policy "Users read own admin role" on public.user_roles
  for select to authenticated
  using ((select auth.uid()) = user_id);
grant select on public.user_roles to authenticated;
;

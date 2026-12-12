-- Admin-only RPCs are not part of the player-facing application.
-- Keep player completion, dashboard, and leaderboard RPCs available to authenticated players.
revoke execute on function public.admin_get_tuzla_quest_config() from public, anon, authenticated;
revoke execute on function public.admin_set_tuzla_quest_qr(text, text) from public, anon, authenticated;
revoke execute on function public.get_tuzla_admin_dashboard(integer) from public, anon, authenticated;

grant execute on function public.admin_get_tuzla_quest_config() to service_role;
grant execute on function public.admin_set_tuzla_quest_qr(text, text) to service_role;
grant execute on function public.get_tuzla_admin_dashboard(integer) to service_role;
;

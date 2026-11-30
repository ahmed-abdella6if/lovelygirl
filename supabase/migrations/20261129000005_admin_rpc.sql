-- Status / payment updates from the dashboard, with an optional note stored in order_status_history.
-- SECURITY INVOKER: the caller's RLS policies (owner/admin/support) decide whether the update is allowed.
create or replace function public.admin_update_order(p_order uuid, p_status text default null,
  p_payment_status text default null, p_note text default null)
returns void language plpgsql volatile security invoker set search_path = public as $$
declare n int;
begin
  if not public.has_role(array['owner','admin','support']) then raise exception 'FORBIDDEN'; end if;
  perform set_config('app.status_note', coalesce(left(p_note, 500), ''), true);
  update orders set status = coalesce(p_status, status), payment_status = coalesce(p_payment_status, payment_status)
   where id = p_order;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'ORDER_NOT_FOUND'; end if;
end $$;
revoke execute on function public.admin_update_order(uuid, text, text, text) from public, anon;
grant execute on function public.admin_update_order(uuid, text, text, text) to authenticated;


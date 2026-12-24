create or replace function public.buscar_meus_pedidos()
returns setof public.pedidos
language sql
security definer
set search_path = public
as $$
  select *
  from public.pedidos
  where (user_id = auth.uid() or lower(cliente_email) = lower(auth.jwt() ->> 'email'))
    and status_pagamento <> 'AGENDADO_CRM'
  order by data_agendada desc;
$$;

grant execute on function public.buscar_meus_pedidos() to authenticated;
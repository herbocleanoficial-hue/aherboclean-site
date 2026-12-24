create or replace function public.buscar_agenda_para_crm()
returns setof public.pedidos
language sql
security definer
set search_path = public
as $$
  select *
  from public.pedidos
  where status_pagamento <> 'AGENDADO_CRM'
    and status_pagamento <> 'CANCELADO'
  order by data_agendada asc;
$$;

grant execute on function public.buscar_agenda_para_crm() to anon, authenticated;
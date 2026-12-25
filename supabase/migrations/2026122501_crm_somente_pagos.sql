-- 1. O CRM só puxa para a agenda pedidos com pagamento confirmado no Asaas
create or replace function public.buscar_agenda_para_crm()
returns setof public.pedidos
language sql
security definer
set search_path = public
as $$
  select *
  from public.pedidos
  where status_pagamento in ('PAGO', 'CONFIRMED', 'RECEIVED')
  order by data_agendada asc;
$$;

grant execute on function public.buscar_agenda_para_crm() to anon, authenticated;

-- 2. O calendário do site só bloqueia horários pagos ou agendados manualmente no CRM
create or replace function public.consultar_horarios_ocupados(data_consulta date)
returns table(horario text)
language sql
security definer
set search_path = public
as $$
  select horario_agendado::text
  from public.pedidos
  where data_agendada = data_consulta
    and status_pagamento in ('PAGO', 'CONFIRMED', 'RECEIVED', 'AGENDADO_CRM');
$$;

grant execute on function public.consultar_horarios_ocupados(date) to anon, authenticated;
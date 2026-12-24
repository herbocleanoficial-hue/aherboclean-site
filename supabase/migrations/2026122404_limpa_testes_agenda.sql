-- 1. Remove os testes do dia 25/12/2026 para liberar os horários
delete from public.pedidos where data_agendada = '2026-12-25';

-- 2. Bloqueia horários na loja apenas se estiverem PAGOS ou AGENDADOS pelo CRM
create or replace function public.consultar_horarios_ocupados(data_consulta text)
returns table (horario text)
language sql
security definer
set search_path = public
as $$
  select distinct horario_agendado::text as horario
  from public.pedidos
  where data_agendada = data_consulta
    and status_pagamento in ('PAGO', 'CONFIRMED', 'AGENDADO_CRM');
$$;

grant execute on function public.consultar_horarios_ocupados(text) to anon, authenticated;
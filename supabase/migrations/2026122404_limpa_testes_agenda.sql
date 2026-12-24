delete from public.pedidos where data_agendada = '2026-12-25'::date;

create or replace function public.consultar_horarios_ocupados(data_consulta text)
returns table (horario text)
language sql
security definer
set search_path = public
as $$
  select distinct horario_agendado::text as horario
  from public.pedidos
  where data_agendada::text = data_consulta
    and status_pagamento in ('PAGO', 'CONFIRMED', 'AGENDADO_CRM');
$$;

grant execute on function public.consultar_horarios_ocupados(text) to anon, authenticated;

drop policy if exists "Cliente ve apenas seus pedidos" on public.pedidos;
create policy "Cliente ve apenas seus pedidos" on public.pedidos
  for select using (
    auth.uid() = user_id
    or lower(cliente_email) = lower(auth.jwt() ->> 'email')
    or lower(auth.jwt() ->> 'email') = 'herbocleanoficial@gmail.com'
  );
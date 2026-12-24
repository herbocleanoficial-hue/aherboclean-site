drop policy if exists "Liberar pedidos" on public.pedidos;

create policy "Cliente ve apenas seus pedidos" on public.pedidos
  for select using (
    auth.uid() = user_id 
    or auth.jwt() ->> 'email' = 'herbocleanoficial@gmail.com'
  );

create policy "Cliente insere seu pedido" on public.pedidos
  for insert with check (auth.uid() = user_id);

create or replace function public.consultar_horarios_ocupados(data_consulta date)
returns table (horario text)
language sql
security definer
as $$
  select horario_agendado::text
  from public.pedidos
  where data_agendada = data_consulta
    and status_pagamento != 'CANCELADO';
$$;

grant execute on function public.consultar_horarios_ocupados(date) to anon, authenticated;
delete from public.pedidos a
using public.pedidos b
where a.id > b.id
  and coalesce(a.cliente_nome, '') = coalesce(b.cliente_nome, '')
  and a.data_agendada = b.data_agendada
  and coalesce(a.horario_agendado, '') = coalesce(b.horario_agendado, '')
  and coalesce(a.valor_total, 0) = coalesce(b.valor_total, 0);

create unique index if not exists idx_pedidos_sem_duplicata
  on public.pedidos (cliente_nome, data_agendada, horario_agendado, valor_total);
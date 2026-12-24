delete from public.pedidos a
using public.pedidos b
where a.id > b.id
  and coalesce(a.cliente_nome, '') = coalesce(b.cliente_nome, '')
  and a.data_agendada = b.data_agendada
  and coalesce(a.horario_agendado, '') = coalesce(b.horario_agendado, '')
  and coalesce(a.valor_total, 0) = coalesce(b.valor_total, 0);
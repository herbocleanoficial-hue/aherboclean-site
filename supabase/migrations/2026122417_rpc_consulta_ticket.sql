-- 1. Garante que as colunas ticket_numero e etapa_servico existam
alter table public.pedidos add column if not exists ticket_numero text;
alter table public.pedidos add column if not exists etapa_servico text default 'CONFIRMADO';

-- 2. Trigger que gera #TKT-XXXXXX automaticamente quando o pedido vira PAGO
create or replace function public.gerar_ticket_ao_pagar()
returns trigger
language plpgsql
as $$
begin
  if (new.status_pagamento in ('PAGO', 'CONFIRMED')) and (new.ticket_numero is null or new.ticket_numero = '') then
    new.ticket_numero := 'TKT-' || upper(substr(md5(new.id::text || now()::text), 1, 6));
  end if;
  return new;
end;
$$;

drop trigger if exists trg_gerar_ticket_pago on public.pedidos;
create trigger trg_gerar_ticket_pago
  before insert or update on public.pedidos
  for each row execute function public.gerar_ticket_ao_pagar();

-- 3. Preenche ticket_numero nos pedidos já pagos
update public.pedidos
set ticket_numero = 'TKT-' || upper(substr(md5(id::text), 1, 6))
where status_pagamento in ('PAGO', 'CONFIRMED')
  and (ticket_numero is null or ticket_numero = '');

-- 4. Cria a função pública de consulta por Ticket
create or replace function public.consultar_ticket_publico(codigo_ticket text)
returns table (
  ticket text,
  primeiro_nome text,
  data_agendada text,
  horario_agendado text,
  status_pagamento text,
  etapa_servico text,
  itens jsonb
)
language sql
security definer
set search_path = public
as $$
  select
    p.ticket_numero::text as ticket,
    split_part(coalesce(p.cliente_nome, 'Cliente'), ' ', 1)::text as primeiro_nome,
    p.data_agendada::text as data_agendada,
    p.horario_agendado::text as horario_agendado,
    p.status_pagamento::text as status_pagamento,
    coalesce(p.etapa_servico, 'CONFIRMADO')::text as etapa_servico,
    p.itens
  from public.pedidos p
  where upper(replace(coalesce(p.ticket_numero, ''), '#', '')) = upper(replace(trim(codigo_ticket), '#', ''))
  limit 1;
$$;

grant execute on function public.consultar_ticket_publico(text) to anon, authenticated;
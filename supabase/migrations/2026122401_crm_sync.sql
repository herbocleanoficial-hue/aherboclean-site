drop policy if exists "Cliente insere seu pedido" on public.pedidos;
create policy "Inserir pedido autenticado ou CRM" on public.pedidos
  for insert with check (
    auth.uid() = user_id 
    or status_pagamento = 'AGENDADO_CRM'
  );
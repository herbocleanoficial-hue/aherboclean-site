drop policy if exists "Cliente ve apenas seus pedidos" on public.pedidos;
create policy "Cliente ve apenas seus pedidos" on public.pedidos
  for select using (
    auth.uid() = user_id
    or lower(cliente_email) = lower(auth.jwt() ->> 'email')
    or lower(auth.jwt() ->> 'email') = 'herbocleanoficial@gmail.com'
  );
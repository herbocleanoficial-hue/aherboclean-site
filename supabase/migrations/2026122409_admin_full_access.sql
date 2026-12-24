drop policy if exists "Admin gerencia todos pedidos" on public.pedidos;
create policy "Admin gerencia todos pedidos" on public.pedidos
  for all using (lower(auth.jwt() ->> 'email') = 'herbocleanoficial@gmail.com')
  with check (lower(auth.jwt() ->> 'email') = 'herbocleanoficial@gmail.com');

drop policy if exists "Admin gerencia todos perfis" on public.perfis;
create policy "Admin gerencia todos perfis" on public.perfis
  for all using (lower(auth.jwt() ->> 'email') = 'herbocleanoficial@gmail.com')
  with check (lower(auth.jwt() ->> 'email') = 'herbocleanoficial@gmail.com');
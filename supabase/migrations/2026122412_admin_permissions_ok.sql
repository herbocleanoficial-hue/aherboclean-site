alter table public.perfis add column if not exists whatsapp text;
alter table public.perfis add column if not exists ativo boolean default true;
alter table public.perfis add column if not exists tipo_conta text default 'Pessoa Física';
alter table public.perfis add column if not exists endereco text;
alter table public.perfis add column if not exists cnpj text;
alter table public.perfis add column if not exists razao_social text;

drop policy if exists "Admin gerencia todos pedidos" on public.pedidos;
create policy "Admin gerencia todos pedidos" on public.pedidos
  for all using (lower(auth.jwt() ->> 'email') = 'herbocleanoficial@gmail.com')
  with check (lower(auth.jwt() ->> 'email') = 'herbocleanoficial@gmail.com');

drop policy if exists "Admin gerencia todos perfis" on public.perfis;
create policy "Admin gerencia todos perfis" on public.perfis
  for all using (lower(auth.jwt() ->> 'email') = 'herbocleanoficial@gmail.com')
  with check (lower(auth.jwt() ->> 'email') = 'herbocleanoficial@gmail.com');

drop policy if exists "Usuario gerencia proprio perfil" on public.perfis;
create policy "Usuario gerencia proprio perfil" on public.perfis
  for all using (auth.uid() = id)
  with check (auth.uid() = id);

insert into public.perfis (id, email, nome, tipo_conta, ativo)
select u.id, u.email, coalesce(u.raw_user_meta_data->>'full_name', u.email), 'Pessoa Física', true
from auth.users u
on conflict (id) do update set email = excluded.email;
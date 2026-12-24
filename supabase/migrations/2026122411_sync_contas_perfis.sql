-- 1. Garante que todas as colunas existam na tabela perfis
alter table public.perfis add column if not exists whatsapp text;
alter table public.perfis add column if not exists ativo boolean default true;
alter table public.perfis add column if not exists tipo_conta text default 'Pessoa Física';
alter table public.perfis add column if not exists endereco text;
alter table public.perfis add column if not exists cnpj text;
alter table public.perfis add column if not exists razao_social text;

-- 2. Libera o próprio cliente logado para inserir e atualizar seu registro em perfis
drop policy if exists "Usuario gerencia proprio perfil" on public.perfis;
create policy "Usuario gerencia proprio perfil" on public.perfis
  for all using (auth.uid() = id)
  with check (auth.uid() = id);

-- 3. Copia imediatamente todas as contas Google já autenticadas em auth.users para public.perfis
insert into public.perfis (id, email, nome, tipo_conta, ativo)
select
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data->>'full_name', u.email),
  'Pessoa Física',
  true
from auth.users u
on conflict (id) do update
  set email = excluded.email,
      nome = coalesce(public.perfis.nome, excluded.nome);
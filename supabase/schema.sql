-- Planner 2027 — estrutura do banco no Supabase
-- Cole este arquivo inteiro em: Supabase → SQL Editor → New query → Run

create table if not exists public.planner_state (
  user_id    uuid        not null references auth.users(id) on delete cascade,
  key        text        not null check (key in ('core','tasks','events','objectives','habits','wheel','journal','fin','reviews','chat','life')),
  data       jsonb       not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

-- Segurança: cada pessoa só enxerga e altera os PRÓPRIOS dados.
alter table public.planner_state enable row level security;

drop policy if exists "ler os proprios dados" on public.planner_state;
create policy "ler os proprios dados" on public.planner_state
  for select using (auth.uid() = user_id);

drop policy if exists "inserir os proprios dados" on public.planner_state;
create policy "inserir os proprios dados" on public.planner_state
  for insert with check (auth.uid() = user_id);

drop policy if exists "alterar os proprios dados" on public.planner_state;
create policy "alterar os proprios dados" on public.planner_state
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "apagar os proprios dados" on public.planner_state;
create policy "apagar os proprios dados" on public.planner_state
  for delete using (auth.uid() = user_id);

-- Planner 2027 — lembretes push (notificações com o app fechado)
-- Cole em: Supabase → SQL Editor → New query → Run
-- Troque TROQUE_PELO_SEGREDO pelo segredo combinado (o mesmo da variável PUSH_SECRET na Vercel).

-- 1) Aparelhos que aceitaram notificações
create table if not exists public.push_subscriptions (
  endpoint   text        primary key,
  user_id    uuid        not null references auth.users(id) on delete cascade,
  sub        jsonb       not null,
  tz         text        not null default 'America/Sao_Paulo',
  created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;

drop policy if exists "push ler os proprios" on public.push_subscriptions;
create policy "push ler os proprios" on public.push_subscriptions
  for select using (auth.uid() = user_id);
drop policy if exists "push inserir os proprios" on public.push_subscriptions;
create policy "push inserir os proprios" on public.push_subscriptions
  for insert with check (auth.uid() = user_id);
drop policy if exists "push alterar os proprios" on public.push_subscriptions;
create policy "push alterar os proprios" on public.push_subscriptions
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "push apagar os proprios" on public.push_subscriptions;
create policy "push apagar os proprios" on public.push_subscriptions
  for delete using (auth.uid() = user_id);

-- 2) Segredo do servidor de lembretes (fora do alcance do app)
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table if not exists private.push_config (secret text primary key);
insert into private.push_config(secret) values ('TROQUE_PELO_SEGREDO') on conflict do nothing;

-- 3) O servidor lê só o necessário para montar os lembretes
create or replace function public.planner_push_targets(p_secret text)
returns table(user_id uuid, endpoint text, sub jsonb, tz text, state jsonb)
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from private.push_config c where c.secret = p_secret) then
    raise exception 'forbidden';
  end if;
  return query
    select s.user_id, s.endpoint, s.sub, s.tz,
           (select jsonb_object_agg(p.key, p.data) from public.planner_state p
             where p.user_id = s.user_id and p.key in ('core','tasks','events','habits','pend'))
      from public.push_subscriptions s;
end $$;

create or replace function public.planner_push_remove(p_secret text, p_endpoint text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from private.push_config c where c.secret = p_secret) then
    raise exception 'forbidden';
  end if;
  delete from public.push_subscriptions where endpoint = p_endpoint;
end $$;

revoke all on function public.planner_push_targets(text) from public;
revoke all on function public.planner_push_remove(text, text) from public;
grant execute on function public.planner_push_targets(text) to anon;
grant execute on function public.planner_push_remove(text, text) to anon;

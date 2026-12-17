-- GBR Racing Lab — notificações push (ADR 0031). Autorizado pelo responsável em 08/12/2026.
-- Inscrições por aparelho, escopadas ao próprio usuário; chave pública VAPID legível por todos;
-- chave privada só no Supabase Vault, lida apenas pelo service_role (Edge Function send-push).

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  endpoint text not null unique check (endpoint ~ '^https://' and length(endpoint) <= 1000),
  p256dh text not null check (length(p256dh) between 60 and 200),
  auth text not null check (length(auth) between 16 and 64),
  topics text[] not null default array['duelos','eventos','avisos']::text[]
    check (topics <@ array['duelos','eventos','avisos']::text[]),
  user_agent text check (length(user_agent) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user_id_idx on public.push_subscriptions(user_id);
alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;
grant select, update, delete on public.push_subscriptions to authenticated;

create policy push_subscriptions_select_own on public.push_subscriptions
  for select to authenticated using (user_id = (select auth.uid()));
create policy push_subscriptions_update_own on public.push_subscriptions
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy push_subscriptions_delete_own on public.push_subscriptions
  for delete to authenticated using (user_id = (select auth.uid()));

-- Registro/renovação do aparelho. O endpoint é segredo do navegador: quem o apresenta (logado) passa a ser o dono.
create or replace function public.push_register(p_endpoint text, p_p256dh text, p_auth text, p_topics text[], p_user_agent text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if auth.uid() is null then raise exception 'UNAUTHENTICATED' using errcode = '28000'; end if;
  insert into public.push_subscriptions(user_id, endpoint, p256dh, auth, topics, user_agent)
  values (auth.uid(), p_endpoint, p_p256dh, p_auth, coalesce(p_topics, array['duelos','eventos','avisos']::text[]), left(p_user_agent, 300))
  on conflict (endpoint) do update
    set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth,
        topics = excluded.topics, user_agent = excluded.user_agent, updated_at = now()
  returning id into v_id;
  return v_id;
end $$;
revoke all on function public.push_register(text, text, text, text[], text) from public, anon;
grant execute on function public.push_register(text, text, text, text[], text) to authenticated;

-- Chave pública VAPID (uma linha).
create table if not exists public.push_config (
  id smallint primary key default 1 check (id = 1),
  vapid_public text not null check (length(vapid_public) between 80 and 100),
  updated_at timestamptz not null default now()
);
alter table public.push_config enable row level security;
revoke all on public.push_config from anon, authenticated;
grant select on public.push_config to anon, authenticated;
create policy push_config_read on public.push_config for select to anon, authenticated using (true);

-- Chave privada: grava uma única vez no Vault; leitura só pelo service_role.
create or replace function public.push_set_vapid(p_public text, p_private text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.push_config) then return false; end if;
  perform vault.create_secret(p_private, 'gbr_vapid_private_jwk', 'GBR Racing Lab — chave privada VAPID (Web Push)');
  insert into public.push_config(id, vapid_public) values (1, p_public);
  return true;
end $$;
create or replace function public.push_vapid_private()
returns text language sql security definer set search_path = '' as $$
  select decrypted_secret from vault.decrypted_secrets where name = 'gbr_vapid_private_jwk' limit 1
$$;
revoke all on function public.push_set_vapid(text, text) from public, anon, authenticated;
revoke all on function public.push_vapid_private() from public, anon, authenticated;
grant execute on function public.push_set_vapid(text, text) to service_role;
grant execute on function public.push_vapid_private() to service_role;

-- Histórico de envios (sem dados de aparelho), visível só para administradores.
create table if not exists public.push_log (
  id bigint generated always as identity primary key,
  sent_by uuid references auth.users(id) on delete set null,
  topic text not null check (topic in ('duelos','eventos','avisos')),
  title text not null check (length(title) <= 80),
  body text not null check (length(body) <= 240),
  url text check (length(url) <= 200),
  total int not null default 0, sent int not null default 0, failed int not null default 0, removed int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists push_log_sent_by_idx on public.push_log(sent_by);
alter table public.push_log enable row level security;
revoke all on public.push_log from anon, authenticated;
grant select on public.push_log to authenticated;
create policy push_log_admin_read on public.push_log for select to authenticated using ((select public.am_i_academy_admin()));

-- Supabase SQL Editor でも実行可。実行後に Authentication で3ユーザーを作成し、
-- メールを下記 NUXT_PUBLIC_AUTH_EMAIL_* と一致させ、パスワードを設定する。

create table if not exists public.user_finance_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

comment on table public.user_finance_state is '家計アプリの JSON 状態（ユーザーごと）';

alter table public.user_finance_state enable row level security;

create policy "user_finance_state_select_own"
  on public.user_finance_state for select
  using (auth.uid() = user_id);

create policy "user_finance_state_insert_own"
  on public.user_finance_state for insert
  with check (auth.uid() = user_id);

create policy "user_finance_state_update_own"
  on public.user_finance_state for update
  using (auth.uid() = user_id);

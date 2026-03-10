-- ============================================================
-- Migration 001 — Initial Schema
-- Run via: supabase db push  OR  paste into Supabase SQL editor
-- ============================================================

-- Enable UUID extension (already available in Supabase)
create extension if not exists "uuid-ossp";

-- ─── Chat Sessions ────────────────────────────────────────
create table if not exists chat_sessions (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null,
  title       text not null default 'New Conversation',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table chat_sessions enable row level security;

create policy "Users can manage their own sessions"
  on chat_sessions for all
  using (auth.uid() = user_id);

-- ─── Chat Messages ────────────────────────────────────────
create table if not exists chat_messages (
  id                  uuid primary key default uuid_generate_v4(),
  session_id          uuid not null references chat_sessions(id) on delete cascade,
  user_id             uuid not null,
  role                text not null check (role in ('user', 'assistant', 'system')),
  content             text not null,
  analytics_response  jsonb,
  created_at          timestamptz not null default now()
);

alter table chat_messages enable row level security;

create policy "Users can manage their own messages"
  on chat_messages for all
  using (auth.uid() = user_id);

create index idx_chat_messages_session on chat_messages(session_id, created_at);

-- ─── Dashboards ───────────────────────────────────────────
create table if not exists dashboards (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null,
  name        text not null,
  description text,
  config      jsonb not null default '{}',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table dashboards enable row level security;

create policy "Users can manage their own dashboards"
  on dashboards for all
  using (auth.uid() = user_id);

-- ─── Auto-update updated_at ───────────────────────────────
create or replace function update_updated_at_column()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_chat_sessions_updated_at
  before update on chat_sessions
  for each row execute procedure update_updated_at_column();

create trigger trg_dashboards_updated_at
  before update on dashboards
  for each row execute procedure update_updated_at_column();

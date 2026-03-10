-- ============================================================
-- Seed data — sample rows for local development
-- ============================================================

-- Insert a demo user session (replace user UUID with a real auth.users id)
-- insert into chat_sessions (id, user_id, title)
-- values ('00000000-0000-0000-0000-000000000001', '<your-user-uuid>', 'Demo Session');

-- ─── Example analytics tables ─────────────────────────────
-- These represent your actual business data that the AI will query.

create table if not exists sales (
  id          serial primary key,
  date        date not null,
  region      text not null,
  product     text not null,
  revenue     numeric(12,2) not null,
  units       integer not null,
  created_at  timestamptz not null default now()
);

insert into sales (date, region, product, revenue, units) values
  ('2026-01-01', 'North', 'Widget A', 12000.00, 120),
  ('2026-01-01', 'South', 'Widget B', 8500.50,  95),
  ('2026-02-01', 'North', 'Widget A', 15000.00, 150),
  ('2026-02-01', 'East',  'Widget C', 11200.00, 112),
  ('2026-03-01', 'North', 'Widget B', 9800.00,  98),
  ('2026-03-01', 'South', 'Widget A', 13400.00, 134),
  ('2026-03-01', 'West',  'Widget C', 7600.75,  76);

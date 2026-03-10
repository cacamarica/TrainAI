# Implementation Roadmap

## Phase 1 — Foundation (Week 1)

### Step 1: Environment Setup
- [ ] `npm install` to install all dependencies
- [ ] Copy `.env.example` → `.env.local` and fill in values
- [ ] Create a Supabase project at supabase.com

### Step 2: Database
- [ ] Run `supabase/migrations/001_init.sql` in Supabase SQL editor
- [ ] Run `supabase/seed.sql` to insert sample sales data
- [ ] Verify tables: `chat_sessions`, `chat_messages`, `dashboards`, `sales`

### Step 3: n8n Setup
- [ ] Install n8n locally: `npx n8n` or Docker `docker run -it --rm --name n8n -p 5678:5678 n8nio/n8n`
- [ ] Import `n8n/workflows/analytics-agent.json`
- [ ] Add OpenAI API credentials
- [ ] Add Supabase PostgreSQL credentials
- [ ] Update SQL system prompt with your actual table schema
- [ ] Activate workflow
- [ ] Test webhook: `curl -X POST http://localhost:5678/webhook/analytics-agent -H "Content-Type: application/json" -d '{"message":"show total revenue by region","sessionId":"test","history":[]}'`

### Step 4: Frontend Smoke Test
- [ ] `npm run dev`
- [ ] Open http://localhost:3000
- [ ] Verify redirect to /dashboard
- [ ] Ask a question in chat
- [ ] Confirm chart renders

---

## Phase 2 — Core Features (Week 2)

### Step 5: Visualization Polish
- [ ] Test all chart types: line, bar, pie, scatter, table, metric
- [ ] Handle edge cases: empty data, single row, very wide tables
- [ ] Add colour scheme options to VisualizationSpec

### Step 6: Dashboard Builder
- [ ] Pin a chart from chat → appears in builder
- [ ] Drag and resize panels
- [ ] Save dashboard to Supabase
- [ ] Reload page — dashboard persists

### Step 7: Chat History
- [ ] Verify messages persist in `chat_messages` table
- [ ] Test multi-turn context: ask a follow-up question
- [ ] Implement session switcher in sidebar

---

## Phase 3 — Production Hardening (Week 3+)

### Step 8: Authentication
- [ ] Enable Supabase Auth (email/password or OAuth)
- [ ] Add Supabase `middleware.ts` for session refresh
- [ ] Replace `x-user-id` header with `auth.uid()` from session
- [ ] Verify RLS policies protect all tables

### Step 9: Rate Limiting & Security
- [ ] Add rate limiting to `/api/chat` (e.g., Upstash Ratelimit)
- [ ] Add n8n webhook secret validation
- [ ] Validate SQL output more strictly (allowlist of table names)
- [ ] Add CSP headers to `next.config.ts`

### Step 10: Performance
- [ ] Add SWR or React Query to replace manual `fetch` in `useDashboard`
- [ ] Implement streaming responses for long AI queries
- [ ] Add Redis caching layer in n8n for repeated queries
- [ ] Lazy-load Vega only when a chart is in viewport

### Step 11: Analytics & Observability
- [ ] Add error logging (e.g., Sentry)
- [ ] Log n8n execution stats
- [ ] Add a query history panel to the sidebar

### Step 12: Deployment
- [ ] Deploy Next.js to Vercel: `vercel deploy`
- [ ] Deploy n8n to Railway/Render/EC2
- [ ] Set production environment variables
- [ ] Configure Supabase production project
- [ ] Run smoke tests against production

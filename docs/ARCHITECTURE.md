# Architecture Overview

## System Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser (Next.js)                        │
│                                                                 │
│  ┌──────────────────┐     pin chart     ┌───────────────────┐  │
│  │  Chat Interface  │──────────────────▶│ Dashboard Builder │  │
│  │  (ChatInterface) │                   │ (DashboardBuilder)│  │
│  └────────┬─────────┘                   └───────────────────┘  │
│           │ POST /api/chat                                      │
└───────────┼─────────────────────────────────────────────────────┘
            │
            ▼
┌─────────────────────────────────────────────────────────────────┐
│                   Next.js API Route (/api/chat)                 │
│  • Validates request                                            │
│  • Fetches chat history from Supabase                          │
│  • Forwards payload to n8n webhook                             │
│  • Persists messages to Supabase                               │
└───────────┬─────────────────────────────────────────────────────┘
            │ POST (JSON payload)
            ▼
┌─────────────────────────────────────────────────────────────────┐
│                      n8n Webhook Workflow                       │
│                                                                 │
│  Webhook Trigger                                                │
│       ↓                                                         │
│  Parse & Validate Input                                         │
│       ↓                                                         │
│  AI: Generate SQL  (OpenAI GPT-4o)                             │
│       ↓                                                         │
│  Route AI Output                                                │
│    ├──[sql_query]──▶  Execute SQL on Supabase (PostgreSQL)     │
│    │                        ↓                                  │
│    │               AI: Generate Visualization Spec             │
│    │                        ↓                                  │
│    │               Assemble Visualization Response             │
│    │                        ↓                                  │
│    └──[direct_answer]──▶  Assemble Message Response            │
│                                ↓                               │
│                     Respond to Webhook (JSON)                  │
└─────────────────────────────────────────────────────────────────┘
            │
            ▼
┌─────────────────────────────────────────────────────────────────┐
│                       Supabase PostgreSQL                       │
│  • chat_sessions    • chat_messages    • dashboards            │
│  • [your business tables: sales, etc.]                         │
└─────────────────────────────────────────────────────────────────┘
```

---

## Response Schema

### Visualization Response
```json
{
  "type": "visualization",
  "summary": "Revenue grew 23% in Q1 compared to Q4.",
  "data": [{ "date": "2026-01-01", "revenue": 12000 }, ...],
  "visualization": {
    "chart": "line | bar | pie | scatter | table | metric",
    "x": "date",
    "y": "revenue",
    "series": "region"
  }
}
```

### Message Response
```json
{
  "type": "message",
  "message": "I couldn't find any data matching that query."
}
```

---

## Folder Structure

```
src/
├── app/
│   ├── (dashboard)/
│   │   ├── layout.tsx              ← Shell with sidebar navigation
│   │   └── dashboard/
│   │       ├── page.tsx            ← Split-pane: Chat + Builder
│   │       └── builder/page.tsx    ← Full-page builder
│   ├── api/
│   │   ├── chat/route.ts           ← POST — forwards message to n8n
│   │   └── dashboard/
│   │       ├── route.ts            ← GET list, POST create
│   │       └── [id]/route.ts       ← GET, PUT, DELETE single
│   ├── layout.tsx
│   ├── page.tsx                    ← Redirects to /dashboard
│   └── globals.css
│
├── components/
│   ├── chat/
│   │   ├── ChatInterface.tsx       ← Full chat panel
│   │   ├── ChatMessage.tsx         ← Single message (text + chart)
│   │   ├── ChatInput.tsx           ← Textarea + send + suggestion chips
│   │   └── MessageList.tsx         ← Scrollable message feed
│   ├── visualization/
│   │   ├── ChartRenderer.tsx       ← Routes to correct renderer
│   │   ├── VegaChartWrapper.tsx    ← Vega-Lite spec builder + lazy render
│   │   ├── VegaChart.tsx           ← react-vega component
│   │   ├── DataTable.tsx           ← Sortable, paginated table
│   │   ├── MetricCard.tsx          ← KPI big-number card
│   │   └── VisualizationWrapper.tsx← Full card with summary + toggle
│   ├── dashboard/
│   │   ├── DashboardBuilder.tsx    ← Creates/selects/saves dashboards
│   │   ├── DashboardGrid.tsx       ← react-grid-layout drag-drop grid
│   │   └── DashboardPanel.tsx      ← Single resizable chart panel
│   └── ui/
│       ├── Button.tsx
│       ├── Card.tsx
│       ├── Spinner.tsx
│       └── ErrorBoundary.tsx
│
├── hooks/
│   ├── useChat.ts                  ← Sends messages, manages state
│   └── useDashboard.ts             ← Dashboard CRUD + server sync
│
├── store/
│   ├── chatStore.ts                ← Zustand chat session state
│   └── dashboardStore.ts           ← Zustand dashboard state
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts               ← Browser client
│   │   ├── server.ts               ← Server (RSC/Route Handler) client
│   │   └── queries.ts              ← All DB query functions
│   ├── n8n/client.ts               ← Webhook caller + response normaliser
│   ├── vega/
│   │   ├── specBuilder.ts          ← VisualizationSpec → Vega-Lite spec
│   │   └── transforms.ts           ← Data helpers (sort, derive, infer)
│   └── utils.ts                    ← cn() helper
│
├── types/
│   ├── visualization.ts            ← VisualizationSpec, response types
│   ├── chat.ts                     ← ChatMessage, ChatSession
│   ├── dashboard.ts                ← Dashboard, DashboardPanel, GridLayout
│   └── api.ts                      ← Generic API envelope, n8n types
│
n8n/workflows/
└── analytics-agent.json            ← Importable n8n workflow
│
supabase/
├── migrations/001_init.sql         ← Schema (chat_sessions, messages, dashboards)
└── seed.sql                        ← Sample sales data
│
docs/
├── ARCHITECTURE.md  ← This file
├── API.md
└── N8N_WORKFLOW.md
```

---

## Key Design Decisions

| Decision | Rationale |
|---|---|
| n8n for AI orchestration | Visual workflow editor speeds up iteration; swappable AI models without redeploy |
| Zustand over Redux | Minimal boilerplate for prototype-scale state |
| Vega-Lite over ECharts/Recharts | Declarative JSON spec matches AI-generated output naturally |
| react-grid-layout | Proven drag-and-drop grid with minimal API surface |
| Supabase | Instant Postgres + auth + RLS without infra overhead |
| Next.js App Router | Server Components + Route Handlers in one framework |
| AI prompt separation | SQL generation and viz spec generation are separate prompts for reliability |

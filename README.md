# TrainAI — Conversational Analytics Platform

> Ask questions about your company data in plain English. Get instant charts, insights, and drag-and-drop dashboards.

---

## Quick Start

```bash
# 1. Clone & install
npm install

# 2. Configure environment
cp .env.example .env.local
# Only one variable required:
# N8N_CHAT_URL=https://neten.arcai.web.id/webhook/894fafb1-b6e3-40c3-a1e9-e541592ea657/chat

# 3. Start the dev server
npm run dev
# → http://localhost:3000
```

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), React 18, Tailwind CSS |
| State | Zustand |
| Charts | Vega-Lite via react-vega |
| Dashboard Grid | react-grid-layout |
| AI / Workflow | n8n (Chat trigger URL) |

---

## Docs

- [Architecture Overview](docs/ARCHITECTURE.md)
- [API Reference](docs/API.md)
- [n8n Workflow Guide](docs/N8N_WORKFLOW.md)

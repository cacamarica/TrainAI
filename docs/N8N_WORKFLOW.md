# n8n Workflow Guide

## Import Steps

1. Open your n8n instance (self-hosted or cloud).
2. Go to **Workflows → Import from File**.
3. Select `n8n/workflows/analytics-agent.json`.
4. Configure credentials (see below).
5. Activate the workflow.

---

## Required Credentials

### OpenAI API
- Name: `OpenAI` (matches credential id in JSON)
- Type: n8n-nodes-base.openAiApi
- Fields: API Key

### Supabase PostgreSQL
- Name: `Supabase PostgreSQL`
- Type: n8n-nodes-base.postgres
- Fields: Host, Port (5432), Database (postgres), User (postgres), Password, SSL: Required

To get connection details: Supabase Dashboard → Settings → Database → Connection string → URI or parameters.

---

## Workflow Nodes

```
Webhook Trigger
    ↓
Parse & Validate Input (Code)
    ↓
AI: Generate SQL (OpenAI GPT-4o)
    ↓
Route AI Output (Code)
    ├──[sql_query]──▶ Execute SQL on Supabase (Postgres)
    │                        ↓
    │               AI: Generate Visualization Spec (OpenAI)
    │                        ↓
    │               Assemble Visualization Response (Code)
    │                        ↓
    └──[direct_answer]──▶ Assemble Message Response (Code)
                                ↓
                      Respond to Webhook
```

---

## AI Prompt Strategy

### Prompt 1 — SQL Generation
**Goal:** Convert natural language to a safe SELECT query.

Key rules enforced:
- Output JSON only (`{ "type": "sql_query", "sql": "...", "intent": "..." }`)
- Only SELECT allowed (validated by code node)
- Schema context provided in system prompt
- LIMIT 500 rows enforced

**Model:** GPT-4o (recommended for SQL accuracy)

### Prompt 2 — Visualization Spec
**Goal:** Analyse the returned dataset and decide the best chart.

Key rules enforced:
- Output JSON only with `summary` + `visualization` fields
- Chart type selection logic in system prompt
- Column names extracted from actual dataset columns

---

## Extending the Workflow

### Add a new table
Update the system prompt in **AI: Generate SQL** node to include your table schema:

```
AVAILABLE TABLES:
- sales(id, date, region, product, revenue, units, created_at)
- users(id, name, email, plan, created_at)
- events(id, user_id, event_type, properties, occurred_at)
```

### Add memory / conversation context
Pass the `history` array from the webhook payload into the AI prompt:
```
Previous conversation:
{{ JSON.stringify($json.history) }}
```

### Add caching
Insert a Redis/Upstash node between "Route AI Output" and "Execute SQL" to cache query results by a hash of the SQL string.

---

## Webhook URL

After importing and activating:
```
https://your-n8n-instance/webhook/analytics-agent
```

Set this as `N8N_WEBHOOK_URL` in `.env.local`.

## Webhook Security

Add an `X-Webhook-Secret` header check node at the top of the workflow to validate `process.env.N8N_WEBHOOK_SECRET`:
```js
const secret = $input.first().json.headers['x-webhook-secret'];
if (secret !== process.env.N8N_WEBHOOK_SECRET) {
  throw new Error('Unauthorized');
}
```

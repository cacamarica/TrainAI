# API Reference

## Base URL
`http://localhost:3000/api` (development)

All endpoints return `ApiResponse<T>`:
```ts
{ success: true,  data: T }
{ success: false, error: string }
```

---

## POST /api/chat

Send a message to the analytics AI agent.

### Request Body
```json
{
  "message": "Show revenue by region this year",
  "sessionId": "optional-uuid-to-continue-session"
}
```

### Response — Visualization
```json
{
  "success": true,
  "data": {
    "sessionId": "uuid",
    "messageId": "uuid",
    "response": {
      "type": "visualization",
      "summary": "North region led with $45k revenue.",
      "data": [{ "region": "North", "revenue": 45000 }, ...],
      "visualization": {
        "chart": "bar",
        "x": "region",
        "y": "revenue"
      }
    }
  }
}
```

### Response — Message
```json
{
  "success": true,
  "data": {
    "sessionId": "uuid",
    "messageId": "uuid",
    "response": {
      "type": "message",
      "message": "I couldn't interpret that query."
    }
  }
}
```

---

## GET /api/dashboard

Returns all dashboards for the current user.

```json
{
  "success": true,
  "data": [{ "id": "uuid", "name": "Q1 Overview", "panels": [...] }]
}
```

---

## POST /api/dashboard

Create a new dashboard.

### Request Body
```json
{ "name": "Sales Overview", "description": "Optional" }
```

---

## GET /api/dashboard/:id

Return a single dashboard by ID.

---

## PUT /api/dashboard/:id

Replace a dashboard's full config (used for layout saves).

### Request Body
Full `Dashboard` object.

---

## DELETE /api/dashboard/:id

Delete a dashboard permanently.

---

## Authentication

In the prototype, `x-user-id` header is used as a placeholder.
For production, integrate Supabase Auth and replace with JWT-based `auth.uid()` RLS.

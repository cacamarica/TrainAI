import type { AnalyticsResponse } from '@/types/visualization'

const N8N_CHAT_URL = process.env.N8N_CHAT_URL!

/**
 * Send a user message to the n8n Chat URL and receive a structured
 * AnalyticsResponse.
 *
 * n8n chat endpoint contract:
 *   POST <N8N_CHAT_URL>
 *   Body: { sessionId, action: 'sendMessage', chatInput: string }
 *   Response: JSON array, e.g. [{ output: "{...}" }]
 *
 * The `output` field contains either:
 *   - A JSON string that parses to AnalyticsResponse
 *   - A plain text fallback (treated as a message response)
 */
export async function sendToN8n(
  message: string,
  sessionId: string
): Promise<AnalyticsResponse> {
  if (!N8N_CHAT_URL) {
    throw new Error('N8N_CHAT_URL is not configured')
  }

  const res = await fetch(N8N_CHAT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId,
      action: 'sendMessage',
      chatInput: message,
    }),
    signal: AbortSignal.timeout(60_000),
  })

  if (!res.ok) {
    const body = await res.text().catch(() => 'no body')
    throw new Error(`n8n responded ${res.status}: ${body}`)
  }

  // n8n chat returns a JSON array: [{ output: '...' }, ...]
  const rawArray: unknown = await res.json()
  return parseN8nChatResponse(rawArray)
}

/**
 * Parse the JSON array returned by the n8n chat endpoint.
 * Handles both structured AnalyticsResponse JSON and plain text output.
 */
function parseN8nChatResponse(rawArray: unknown): AnalyticsResponse {
  // Accept both an array and a plain object (defensive)
  const first = Array.isArray(rawArray) ? rawArray[0] : rawArray

  if (!first || typeof first !== 'object') {
    return { type: 'message', message: 'Empty response from n8n.' }
  }

  // Extract the output value — n8n AI Agent nodes use the 'output' key
  const outputRaw: unknown =
    (first as Record<string, unknown>).output ??
    (first as Record<string, unknown>).text ??
    (first as Record<string, unknown>).message

  if (outputRaw == null) {
    return { type: 'message', message: 'No output field in n8n response.' }
  }

  // outputRaw may already be a parsed object, or a JSON string
  let parsed: unknown
  if (typeof outputRaw === 'object') {
    parsed = outputRaw
  } else {
    try {
      parsed = JSON.parse(String(outputRaw))
    } catch {
      // Not JSON — treat as a plain message
      return { type: 'message', message: String(outputRaw) }
    }
  }

  return normaliseAnalyticsResponse(parsed)
}

/**
 * Convert a loosely-typed object into a strict AnalyticsResponse.
 */
function normaliseAnalyticsResponse(raw: unknown): AnalyticsResponse {
  if (!raw || typeof raw !== 'object') {
    return { type: 'message', message: String(raw ?? 'Unknown response.') }
  }

  const r = raw as Record<string, unknown>

  // Explicit visualization type with real data
  const hasVisualization = r.visualization && typeof r.visualization === 'object'
  const hasData = Array.isArray(r.data) && r.data.length > 0

  if (hasVisualization && hasData) {
    const viz = r.visualization as Record<string, unknown>
    return {
      type: 'visualization',
      summary: String(r.summary ?? r.message ?? ''),
      data: r.data as Record<string, string | number | boolean | null>[],
      visualization: {
        chart: viz.chart as 'line' | 'bar' | 'pie' | 'scatter' | 'table' | 'metric',
        x: viz.x as string | undefined,
        y: viz.y as string | undefined,
        series: viz.series as string | undefined,
      },
    }
  }

  // Plain message — covers both explicit type:'message' and
  // the {sql,data,visualization,insights,message} shape where data is null
  if (typeof r.message === 'string' && r.message.trim()) {
    return { type: 'message', message: r.message.trim() }
  }

  if (r.type === 'message' && r.message) {
    return { type: 'message', message: String(r.message) }
  }

  // Last resort: surface any string output field
  return {
    type: 'message',
    message: typeof r.output === 'string' ? r.output : JSON.stringify(r),
  }
}

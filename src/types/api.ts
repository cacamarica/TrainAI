// ─── Generic API envelope ─────────────────────────────────────────────────────

export interface ApiSuccess<T> {
  success: true
  data: T
}

export interface ApiError {
  success: false
  error: string
  code?: string
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError

// ─── n8n Chat ────────────────────────────────────────────────────────────────

/** Body sent to the n8n Chat trigger URL */
export interface N8nChatPayload {
  sessionId: string
  action: 'sendMessage'
  chatInput: string
}

/** A single item in the JSON array returned by the n8n Chat trigger */
export interface N8nChatResponseItem {
  output?: unknown
  text?: unknown
  message?: unknown
  [key: string]: unknown
}

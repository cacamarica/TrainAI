import type { AnalyticsResponse } from './visualization'

// ─── Message Roles ───────────────────────────────────────────────────────────

export type MessageRole = 'user' | 'assistant' | 'system'

export type MessageStatus = 'sending' | 'streaming' | 'done' | 'error'

// ─── Chat Message ─────────────────────────────────────────────────────────────

export interface ChatMessage {
  id: string
  role: MessageRole
  /** Raw text content (for user messages or plain assistant messages) */
  content: string
  /** Populated when the assistant returns a structured analytics response */
  analyticsResponse?: AnalyticsResponse
  status: MessageStatus
  timestamp: Date
}

// ─── Chat Session ─────────────────────────────────────────────────────────────

export interface ChatSession {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: Date
  updatedAt: Date
}

// ─── Request / Response ───────────────────────────────────────────────────────

export interface ChatRequest {
  message: string
  sessionId?: string
  /** Previous messages for context (last N turns) */
  history?: Array<{ role: MessageRole; content: string }>
}

export interface ChatApiResponse {
  sessionId: string
  messageId: string
  response: AnalyticsResponse
}

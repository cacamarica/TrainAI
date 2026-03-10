import { create } from 'zustand'
import type { ChatMessage, ChatSession } from '@/types/chat'
import type { AnalyticsResponse } from '@/types/visualization'

interface ChatStore {
  sessions: Record<string, ChatSession>
  activeSessionId: string

  addUserMessage: (sessionId: string, text: string) => string
  setAssistantResponse: (
    sessionId: string,
    messageId: string,
    response: AnalyticsResponse
  ) => void
  setMessageStatus: (
    sessionId: string,
    messageId: string,
    status: ChatMessage['status']
  ) => void
  createSession: () => string
  setActiveSession: (id: string) => void
}

function makeSession(id: string): ChatSession {
  const now = new Date()
  return { id, title: 'New Conversation', messages: [], createdAt: now, updatedAt: now }
}

export const useChatStore = create<ChatStore>((set) => ({
  // Start empty — session is created client-side in useChat to avoid SSR mismatch
  sessions: {},
  activeSessionId: '',

  addUserMessage(sessionId, text) {
    const id = crypto.randomUUID()
    set((s) => {
      const session = s.sessions[sessionId] ?? makeSession(sessionId)
      const userMsg: ChatMessage = {
        id,
        role: 'user',
        content: text,
        status: 'done',
        timestamp: new Date(),
      }
      // Sentinel assistant message shown while waiting
      const pendingMsg: ChatMessage = {
        id: `${id}-pending`,
        role: 'assistant',
        content: '',
        status: 'sending',
        timestamp: new Date(),
      }
      return {
        sessions: {
          ...s.sessions,
          [sessionId]: {
            ...session,
            messages: [...session.messages, userMsg, pendingMsg],
            updatedAt: new Date(),
          },
        },
      }
    })
    return id
  },

  setAssistantResponse(sessionId, messageId, response) {
    const pendingId = `${messageId}-pending`
    const content =
      response.type === 'message' ? response.message : response.summary
    set((s) => {
      const session = s.sessions[sessionId]
      if (!session) return s
      return {
        sessions: {
          ...s.sessions,
          [sessionId]: {
            ...session,
            messages: session.messages.map((m) =>
              m.id === pendingId
                ? { ...m, content, analyticsResponse: response, status: 'done' as const }
                : m
            ),
            updatedAt: new Date(),
          },
        },
      }
    })
  },

  setMessageStatus(sessionId, messageId, status) {
    const pendingId = `${messageId}-pending`
    set((s) => {
      const session = s.sessions[sessionId]
      if (!session) return s
      return {
        sessions: {
          ...s.sessions,
          [sessionId]: {
            ...session,
            messages: session.messages.map((m) =>
              m.id === pendingId ? { ...m, status } : m
            ),
          },
        },
      }
    })
  },

  createSession() {
    const id = crypto.randomUUID()
    set((s) => ({
      sessions: { ...s.sessions, [id]: makeSession(id) },
      activeSessionId: id,
    }))
    return id
  },

  setActiveSession(id) {
    set({ activeSessionId: id })
  },
}))

'use client'

import { useEffect } from 'react'
import { useChatStore } from '@/store/chatStore'
import type { ChatApiResponse } from '@/types/chat'
import type { ApiResponse } from '@/types/api'

/**
 * Encapsulates all chat logic:
 *  - Sending a message to /api/chat
 *  - Writing optimistic UI state via chatStore
 *  - Surfacing loading state
 */
export function useChat() {
  const store = useChatStore()

  // Create the initial session on the client only, avoiding SSR/client UUID mismatch
  useEffect(() => {
    if (!store.activeSessionId) {
      store.createSession()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const sessionId = store.activeSessionId
  const session = store.sessions[sessionId]
  const messages = session?.messages ?? []

  const isLoading = messages.some((m) => m.status === 'sending' || m.status === 'streaming')

  async function sendMessage(text: string) {
    const messageId = store.addUserMessage(sessionId, text)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, sessionId }),
      })

      const json: ApiResponse<ChatApiResponse> = await res.json()

      if (!json.success) {
        store.setMessageStatus(sessionId, messageId, 'error')
        store.setAssistantResponse(sessionId, messageId, {
          type: 'message',
          message: `Error: ${json.error}`,
        })
        return
      }

      store.setAssistantResponse(sessionId, messageId, json.data.response)
    } catch (err) {
      store.setMessageStatus(sessionId, messageId, 'error')
      store.setAssistantResponse(sessionId, messageId, {
        type: 'message',
        message: err instanceof Error ? err.message : 'Network error.',
      })
    }
  }

  return {
    messages,
    sessionId,
    isLoading,
    sendMessage,
    createSession: store.createSession,
    setActiveSession: store.setActiveSession,
    sessions: store.sessions,
  }
}

'use client'

import React from 'react'
import { MessageList } from './MessageList'
import { ChatInput } from './ChatInput'
import { useChat } from '@/hooks/useChat'
import type { VisualizationResponse } from '@/types/visualization'

interface ChatInterfaceProps {
  /** Called when the user pins a chart to the dashboard builder */
  onPin?: (response: VisualizationResponse) => void
}

/**
 * Full-height chat panel.
 * Composes MessageList + ChatInput via the useChat hook.
 */
export function ChatInterface({ onPin }: ChatInterfaceProps) {
  const { messages, isLoading, sendMessage, sessionId } = useChat()

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-gray-800">Analytics Assistant</h2>
          <p className="text-xs text-gray-400" suppressHydrationWarning>
            Session: {sessionId ? sessionId.slice(0, 8) : '—'}…
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
          <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
          Live
        </span>
      </div>

      {/* Messages */}
      <MessageList messages={messages} onPin={onPin} />

      {/* Input */}
      <ChatInput onSend={sendMessage} disabled={isLoading} />
    </div>
  )
}

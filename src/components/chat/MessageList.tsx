'use client'

import React, { useEffect, useRef } from 'react'
import { ChatMessage } from './ChatMessage'
import type { ChatMessage as ChatMessageType } from '@/types/chat'
import type { VisualizationResponse } from '@/types/visualization'

interface MessageListProps {
  messages: ChatMessageType[]
  onPin?: (response: VisualizationResponse) => void
}

/**
 * Scrollable list of chat messages.
 * Auto-scrolls to bottom when a new message arrives.
 */
export function MessageList({ messages, onPin }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center text-gray-400 px-6">
        <span className="text-4xl">📊</span>
        <p className="text-sm leading-relaxed max-w-xs">
          Ask anything about your data.
          <br />
          <span className="text-xs opacity-70">e.g. "Show sales by region last quarter"</span>
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
      {messages.map((msg) => (
        <ChatMessage key={msg.id} message={msg} onPin={onPin} />
      ))}
      <div ref={bottomRef} />
    </div>
  )
}

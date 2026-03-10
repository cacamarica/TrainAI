'use client'

import React from 'react'
import { VisualizationWrapper } from '@/components/visualization/VisualizationWrapper'
import { Spinner } from '@/components/ui/Spinner'
import { isVisualizationResponse } from '@/types/visualization'
import type { ChatMessage as ChatMessageType } from '@/types/chat'
import type { VisualizationResponse } from '@/types/visualization'
import { cn } from '@/lib/utils'

interface ChatMessageProps {
  message: ChatMessageType
  onPin?: (response: VisualizationResponse) => void
}

/**
 * Renders a single chat turn (user or assistant).
 */
export function ChatMessage({ message, onPin }: ChatMessageProps) {
  const isUser = message.role === 'user'
  const isSending = message.status === 'sending' || message.status === 'streaming'

  return (
    <div
      className={cn(
        'flex w-full gap-3',
        isUser ? 'justify-end' : 'justify-start'
      )}
    >
      {/* Avatar — assistant only */}
      {!isUser && (
        <div className="flex-shrink-0 h-7 w-7 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-bold mt-1">
          AI
        </div>
      )}

      <div className={cn('max-w-[85%] space-y-2', isUser ? 'items-end' : 'items-start')}>
        {/* Plain text bubble */}
        {message.content && (
          <div
            className={cn(
              'rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
              isUser
                ? 'bg-brand-600 text-white rounded-tr-sm'
                : 'bg-gray-100 text-gray-800 rounded-tl-sm'
            )}
          >
            {message.content}
          </div>
        )}

        {/* Streaming / loading indicator */}
        {isSending && !message.analyticsResponse && (
          <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-2xl rounded-tl-sm">
            <Spinner size="sm" />
            <span className="text-xs text-gray-500">Analysing…</span>
          </div>
        )}

        {/* Analytics visualization response */}
        {message.analyticsResponse && isVisualizationResponse(message.analyticsResponse) && (
          <VisualizationWrapper
            response={message.analyticsResponse}
            onPin={onPin}
          />
        )}

        {/* Plain message response */}
        {message.analyticsResponse &&
          !isVisualizationResponse(message.analyticsResponse) &&
          message.analyticsResponse.type === 'message' && (
            <div className="rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm bg-gray-100 text-gray-800">
              {message.analyticsResponse.message}
            </div>
          )}

        <time className="block text-[10px] text-gray-400 px-1">
          {message.timestamp.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </time>
      </div>

      {/* Avatar — user only */}
      {isUser && (
        <div className="flex-shrink-0 h-7 w-7 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 text-xs font-bold mt-1">
          U
        </div>
      )}
    </div>
  )
}

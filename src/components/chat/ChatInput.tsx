'use client'

import React, { useState, useRef } from 'react'
import { Button } from '@/components/ui/Button'

interface ChatInputProps {
  onSend: (message: string) => void
  disabled?: boolean
  placeholder?: string
}

const SUGGESTION_PROMPTS = [
  'Show total revenue by region this year',
  'Top 5 products by units sold',
  'Revenue trend over the last 6 months',
  'Compare Q1 vs Q2 performance',
]

/**
 * Multi-line chat input with keyboard shortcut (⌘/Ctrl + Enter to send)
 * and quick-suggestion chips.
 */
export function ChatInput({
  onSend,
  disabled = false,
  placeholder = 'Ask about your data… (⌘↵ to send)',
}: ChatInputProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  function handleSend() {
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setValue('')
    textareaRef.current?.focus()
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="border-t border-gray-200 bg-white px-4 py-3 space-y-2">
      {/* Suggestion chips */}
      <div className="flex flex-wrap gap-1.5">
        {SUGGESTION_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            onClick={() => { setValue(prompt); textareaRef.current?.focus() }}
            disabled={disabled}
            className="rounded-full border border-gray-200 px-2.5 py-0.5 text-xs text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input row */}
      <div className="flex items-end gap-2">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          rows={2}
          placeholder={placeholder}
          className="flex-1 resize-none rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:opacity-50"
        />
        <Button
          onClick={handleSend}
          disabled={!value.trim() || disabled}
          loading={disabled}
          size="md"
          className="flex-shrink-0"
        >
          Send
        </Button>
      </div>
    </div>
  )
}

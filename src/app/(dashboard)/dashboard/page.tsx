'use client'

import { useState } from 'react'
import { ChatInterface } from '@/components/chat/ChatInterface'
import { DashboardBuilder } from '@/components/dashboard/DashboardBuilder'
import type { VisualizationResponse } from '@/types/visualization'

/**
 * Main page: side-by-side chat + dashboard builder (split-pane).
 */
export default function DashboardPage() {
  const [pendingPin, setPendingPin] = useState<VisualizationResponse | null>(null)
  const [showBuilder, setShowBuilder] = useState(false)

  function handlePin(response: VisualizationResponse) {
    setPendingPin(response)
    setShowBuilder(true)
  }

  return (
    <div className="flex h-full gap-0 overflow-hidden">
      {/* Chat panel — always visible */}
      <div className={`flex flex-col ${showBuilder ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-white">
          <h1 className="text-sm font-semibold text-gray-700">Analytics Chat</h1>
          <button
            onClick={() => setShowBuilder((v) => !v)}
            className="text-xs text-brand-600 hover:underline"
          >
            {showBuilder ? 'Hide Builder ›' : '‹ Open Builder'}
          </button>
        </div>
        <div className="flex-1 overflow-hidden p-4">
          <ChatInterface onPin={handlePin} />
        </div>
      </div>

      {/* Dashboard builder panel — slides in */}
      {showBuilder && (
        <div className="w-1/2 border-l border-gray-200 flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 bg-white">
            <h1 className="text-sm font-semibold text-gray-700">Dashboard Builder</h1>
          </div>
          <div className="flex-1 overflow-auto p-4">
            <DashboardBuilder
              pendingPin={pendingPin}
              onPinConsumed={() => setPendingPin(null)}
            />
          </div>
        </div>
      )}
    </div>
  )
}

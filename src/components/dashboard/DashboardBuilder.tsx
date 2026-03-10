'use client'

import React, { useState } from 'react'
import { DashboardGrid } from './DashboardGrid'
import { Button } from '@/components/ui/Button'
import { useDashboard } from '@/hooks/useDashboard'
import type { VisualizationResponse } from '@/types/visualization'

interface DashboardBuilderProps {
  /** Populated when a chart is pinned from the chat */
  pendingPin?: VisualizationResponse | null
  onPinConsumed?: () => void
}

/**
 * Full dashboard builder page.
 * Handles: selecting/creating dashboards, adding pinned charts, saving.
 */
export function DashboardBuilder({ pendingPin, onPinConsumed }: DashboardBuilderProps) {
  const {
    dashboards,
    activeDashboardId,
    setActiveDashboard,
    createDashboard,
    addPanelFromVisualization,
    saveDashboard,
    isSaving,
  } = useDashboard()

  const [newDashName, setNewDashName] = useState('')
  const [showCreate, setShowCreate] = useState(false)

  // Auto-consume the pending pin into the active dashboard
  React.useEffect(() => {
    if (pendingPin && activeDashboardId) {
      addPanelFromVisualization(activeDashboardId, pendingPin)
      onPinConsumed?.()
    }
  }, [pendingPin, activeDashboardId, addPanelFromVisualization, onPinConsumed])

  async function handleCreate() {
    if (!newDashName.trim()) return
    await createDashboard(newDashName.trim())
    setNewDashName('')
    setShowCreate(false)
  }

  return (
    <div className="flex h-full flex-col gap-4">
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <h1 className="text-lg font-semibold text-gray-800">Dashboard Builder</h1>

        {/* Dashboard selector */}
        {dashboards.length > 0 && (
          <select
            value={activeDashboardId ?? ''}
            onChange={(e) => setActiveDashboard(e.target.value)}
            className="rounded-lg border border-gray-300 px-2 py-1 text-sm text-gray-700"
          >
            <option value="" disabled>Select dashboard…</option>
            {dashboards.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        )}

        {/* Create new */}
        {showCreate ? (
          <div className="flex items-center gap-2">
            <input
              autoFocus
              value={newDashName}
              onChange={(e) => setNewDashName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              placeholder="Dashboard name…"
              className="rounded-lg border border-gray-300 px-2 py-1 text-sm"
            />
            <Button size="sm" onClick={handleCreate}>Create</Button>
            <Button size="sm" variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
          </div>
        ) : (
          <Button size="sm" variant="secondary" onClick={() => setShowCreate(true)}>
            + New Dashboard
          </Button>
        )}

        <div className="ml-auto">
          <Button
            size="sm"
            onClick={() => activeDashboardId && saveDashboard(activeDashboardId)}
            loading={isSaving}
            disabled={!activeDashboardId}
          >
            Save
          </Button>
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-auto rounded-xl border border-gray-200 bg-gray-50 p-4">
        {activeDashboardId ? (
          <DashboardGrid dashboardId={activeDashboardId} />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400 text-sm">
            Create or select a dashboard to get started.
          </div>
        )}
      </div>
    </div>
  )
}

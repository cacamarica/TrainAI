'use client'

import { useCallback, useState } from 'react'
import { useDashboardStore } from '@/store/dashboardStore'
import type { VisualizationResponse } from '@/types/visualization'
import type { Dashboard } from '@/types/dashboard'
import type { GridLayout } from '@/types/dashboard'
import type { ApiResponse } from '@/types/api'

/**
 * Hook facade over dashboardStore + server API calls.
 */
export function useDashboard(targetDashboardId?: string) {
  const store = useDashboardStore()
  const activeDashboardId = targetDashboardId ?? store.activeDashboardId
  const dashboard = activeDashboardId ? store.dashboards[activeDashboardId] : null
  const dashboards = Object.values(store.dashboards)
  const [isSaving, setIsSaving] = useState(false)

  const createDashboard = useCallback(
    async (name: string) => {
      const now = new Date()
      const dash: Dashboard = {
        id: crypto.randomUUID(),
        name,
        panels: [],
        cols: 12,
        createdAt: now,
        updatedAt: now,
      }
      store.upsertDashboard(dash)
      store.setActiveDashboard(dash.id)

      // Persist to server
      await fetch('/api/dashboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dash),
      })

      return dash.id
    },
    [store]
  )

  const saveDashboard = useCallback(
    async (id: string) => {
      const dash = store.dashboards[id]
      if (!dash) return
      setIsSaving(true)
      try {
        await fetch(`/api/dashboard/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dash),
        })
      } finally {
        setIsSaving(false)
      }
    },
    [store.dashboards]
  )

  const addPanelFromVisualization = useCallback(
    (dashboardId: string, response: VisualizationResponse) => {
      store.addPanelFromVisualization(dashboardId, response)
    },
    [store]
  )

  const removePanel = useCallback(
    (panelId: string) => {
      if (!activeDashboardId) return
      store.removePanel(activeDashboardId, panelId)
    },
    [activeDashboardId, store]
  )

  const updatePanelLayout = useCallback(
    (panelId: string, layout: Partial<GridLayout>) => {
      if (!activeDashboardId) return
      store.updatePanelLayout(activeDashboardId, panelId, layout)
    },
    [activeDashboardId, store]
  )

  // Load dashboards from server on first use (simple fetch, no SWR for prototype)
  const loadDashboards = useCallback(async () => {
    const res = await fetch('/api/dashboard')
    const json: ApiResponse<Dashboard[]> = await res.json()
    if (json.success) {
      json.data.forEach((d) => store.upsertDashboard(d))
    }
  }, [store])

  return {
    dashboard,
    dashboards,
    activeDashboardId,
    isSaving,
    setActiveDashboard: store.setActiveDashboard,
    createDashboard,
    saveDashboard,
    addPanelFromVisualization,
    removePanel,
    updatePanelLayout,
    loadDashboards,
  }
}

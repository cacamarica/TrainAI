import { create } from 'zustand'
import type { Dashboard, DashboardPanel, GridLayout } from '@/types/dashboard'
import type { VisualizationResponse } from '@/types/visualization'

interface DashboardStore {
  dashboards: Record<string, Dashboard>
  activeDashboardId: string | null

  setActiveDashboard: (id: string) => void
  upsertDashboard: (dashboard: Dashboard) => void
  addPanelFromVisualization: (
    dashboardId: string,
    response: VisualizationResponse
  ) => void
  removePanel: (dashboardId: string, panelId: string) => void
  updatePanelLayout: (
    dashboardId: string,
    panelId: string,
    layout: Partial<GridLayout>
  ) => void
}

export const useDashboardStore = create<DashboardStore>((set) => ({
  dashboards: {},
  activeDashboardId: null,

  setActiveDashboard(id) {
    set({ activeDashboardId: id })
  },

  upsertDashboard(dashboard) {
    set((s) => ({
      dashboards: { ...s.dashboards, [dashboard.id]: dashboard },
      activeDashboardId: s.activeDashboardId ?? dashboard.id,
    }))
  },

  addPanelFromVisualization(dashboardId, response) {
    set((s) => {
      const dash = s.dashboards[dashboardId]
      if (!dash) return s

      // Stack new panel below existing ones
      const maxY = dash.panels.reduce(
        (acc, p) => Math.max(acc, p.layout.y + p.layout.h),
        0
      )

      const newPanel: DashboardPanel = {
        id: crypto.randomUUID(),
        title: response.summary.slice(0, 60),
        query: response.summary,
        data: response.data,
        visualization: response.visualization,
        summary: response.summary,
        layout: { x: 0, y: maxY, w: 6, h: 5 },
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      return {
        dashboards: {
          ...s.dashboards,
          [dashboardId]: {
            ...dash,
            panels: [...dash.panels, newPanel],
            updatedAt: new Date(),
          },
        },
      }
    })
  },

  removePanel(dashboardId, panelId) {
    set((s) => {
      const dash = s.dashboards[dashboardId]
      if (!dash) return s
      return {
        dashboards: {
          ...s.dashboards,
          [dashboardId]: {
            ...dash,
            panels: dash.panels.filter((p) => p.id !== panelId),
            updatedAt: new Date(),
          },
        },
      }
    })
  },

  updatePanelLayout(dashboardId, panelId, layout) {
    set((s) => {
      const dash = s.dashboards[dashboardId]
      if (!dash) return s
      return {
        dashboards: {
          ...s.dashboards,
          [dashboardId]: {
            ...dash,
            panels: dash.panels.map((p) =>
              p.id === panelId
                ? { ...p, layout: { ...p.layout, ...layout }, updatedAt: new Date() }
                : p
            ),
          },
        },
      }
    })
  },
}))

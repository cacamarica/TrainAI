'use client'

import React, { useCallback } from 'react'
import GridLayout, { type Layout } from 'react-grid-layout'
import { DashboardPanel } from './DashboardPanel'
import { useDashboard } from '@/hooks/useDashboard'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'

interface DashboardGridProps {
  dashboardId: string
}

const COLS = 12
const ROW_HEIGHT = 60

/**
 * Drag-and-drop grid of dashboard panels powered by react-grid-layout.
 */
export function DashboardGrid({ dashboardId }: DashboardGridProps) {
  const { dashboard, updatePanelLayout, removePanel } = useDashboard(dashboardId)

  const handleLayoutChange = useCallback(
    (newLayout: Layout[]) => {
      newLayout.forEach((item) => {
        updatePanelLayout(item.i, {
          x: item.x,
          y: item.y,
          w: item.w,
          h: item.h,
        })
      })
    },
    [updatePanelLayout]
  )

  if (!dashboard) {
    return (
      <div className="flex items-center justify-center h-40 text-gray-400 text-sm">
        Dashboard not found.
      </div>
    )
  }

  if (dashboard.panels.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-40 text-gray-400 text-sm gap-2">
        <span className="text-3xl">📌</span>
        <p>Pin charts from the chat to add them here.</p>
      </div>
    )
  }

  const layout: Layout[] = dashboard.panels.map((p) => ({
    i: p.id,
    x: p.layout.x,
    y: p.layout.y,
    w: p.layout.w,
    h: p.layout.h,
    minW: p.layout.minW ?? 3,
    minH: p.layout.minH ?? 3,
  }))

  return (
    <GridLayout
      className="layout"
      layout={layout}
      cols={COLS}
      rowHeight={ROW_HEIGHT}
      width={1200}
      draggableHandle=".drag-handle"
      onLayoutChange={handleLayoutChange}
      resizeHandles={['se']}
    >
      {dashboard.panels.map((panel) => (
        <div key={panel.id}>
          <DashboardPanel
            panel={panel}
            onRemove={removePanel}
            dragHandleClassName="drag-handle"
          />
        </div>
      ))}
    </GridLayout>
  )
}

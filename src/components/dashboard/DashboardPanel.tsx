'use client'

import React from 'react'
import { ChartRenderer } from '@/components/visualization/ChartRenderer'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import type { DashboardPanel as DashboardPanelType } from '@/types/dashboard'

interface DashboardPanelProps {
  panel: DashboardPanelType
  onRemove?: (id: string) => void
  /** Drag handle class injected by react-grid-layout */
  dragHandleClassName?: string
}

/**
 * A single resizable/draggable panel that wraps a ChartRenderer.
 */
export function DashboardPanel({
  panel,
  onRemove,
  dragHandleClassName = 'drag-handle',
}: DashboardPanelProps) {
  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className={`cursor-move ${dragHandleClassName}`}>
        <CardTitle className="truncate text-sm">{panel.title}</CardTitle>
        <div className="flex items-center gap-1">
          {onRemove && (
            <button
              onClick={() => onRemove(panel.id)}
              title="Remove panel"
              className="rounded p-0.5 text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            >
              ✕
            </button>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-2">
        <ChartRenderer
          spec={panel.visualization}
          data={panel.data}
          height={220}
        />
        {panel.summary && (
          <p className="mt-2 text-xs text-gray-500 leading-relaxed line-clamp-2">
            {panel.summary}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

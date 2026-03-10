'use client'

import React, { useState } from 'react'
import { ChartRenderer } from './ChartRenderer'
import { DataTable } from './DataTable'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import type { VisualizationResponse } from '@/types/visualization'

interface VisualizationWrapperProps {
  response: VisualizationResponse
  /** If true, show a "Pin to Dashboard" button */
  onPin?: (response: VisualizationResponse) => void
}

type ViewMode = 'chart' | 'table'

/**
 * Renders a complete visualization response:
 *  - Summary insight text
 *  - Chart or table (toggle)
 *  - Optional "Pin to Dashboard" action
 */
export function VisualizationWrapper({ response, onPin }: VisualizationWrapperProps) {
  const [view, setView] = useState<ViewMode>('chart')

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-base">{response.summary}</CardTitle>
        <div className="flex items-center gap-2">
          <div className="flex rounded-md border border-gray-200 overflow-hidden text-xs">
            {(['chart', 'table'] as ViewMode[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-3 py-1 capitalize transition-colors ${
                  view === v
                    ? 'bg-brand-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
          {onPin && (
            <button
              onClick={() => onPin(response)}
              title="Pin to Dashboard"
              className="rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-600 hover:bg-gray-50"
            >
              📌 Pin
            </button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {view === 'chart' ? (
          <ChartRenderer spec={response.visualization} data={response.data} />
        ) : (
          <DataTable data={response.data} />
        )}
        <p className="mt-3 text-xs text-gray-400">
          {response.data.length} rows returned
        </p>
      </CardContent>
    </Card>
  )
}

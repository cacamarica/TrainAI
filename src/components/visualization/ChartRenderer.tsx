'use client'

import React from 'react'
import { VegaChartWrapper } from './VegaChartWrapper'
import { DataTable } from './DataTable'
import { MetricCard } from './MetricCard'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import type { VisualizationSpec, DataRow } from '@/types/visualization'

interface ChartRendererProps {
  spec: VisualizationSpec
  data: DataRow[]
  /** Optional chart title override */
  title?: string
  width?: number | 'container'
  height?: number
}

/**
 * Top-level dispatcher that routes to the correct renderer based on
 * spec.chart. Keeps all chart-type logic in one place.
 */
export function ChartRenderer({
  spec,
  data,
  title,
  width = 'container',
  height = 320,
}: ChartRendererProps) {
  if (data.length === 0) {
    return (
      <p className="text-sm text-gray-400 py-4 text-center">No data returned.</p>
    )
  }

  return (
    <ErrorBoundary>
      {title && (
        <p className="mb-2 text-sm font-medium text-gray-500">{title}</p>
      )}

      {spec.chart === 'table' ? (
        <DataTable data={data} />
      ) : spec.chart === 'metric' ? (
        <MetricCard data={data} valueField={spec.y} labelField={spec.x} />
      ) : (
        <VegaChartWrapper spec={spec} data={data} width={width} height={height} />
      )}
    </ErrorBoundary>
  )
}

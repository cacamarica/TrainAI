'use client'

import dynamic from 'next/dynamic'
import { Spinner } from '@/components/ui/Spinner'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { buildVegaLiteSpec } from '@/lib/vega/specBuilder'
import type { VisualizationSpec, DataRow } from '@/types/visualization'

// Dynamically import Vega so it doesn't bloat SSR bundle
const VegaLiteChart = dynamic(() => import('./VegaChart'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-40">
      <Spinner />
    </div>
  ),
})

interface VegaChartWrapperProps {
  spec: VisualizationSpec
  data: DataRow[]
  width?: number | 'container'
  height?: number
}

/**
 * Converts our internal VisualizationSpec into a Vega-Lite spec and renders it.
 */
export function VegaChartWrapper({
  spec,
  data,
  width = 'container',
  height = 300,
}: VegaChartWrapperProps) {
  const vegaSpec = buildVegaLiteSpec(spec, data, width, height)

  return (
    <ErrorBoundary>
      <VegaLiteChart spec={vegaSpec} />
    </ErrorBoundary>
  )
}

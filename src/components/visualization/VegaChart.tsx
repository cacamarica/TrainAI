'use client'

import { VegaLite, type VegaLiteProps } from 'react-vega'
import type { TopLevelSpec } from 'vega-lite'

interface VegaChartProps {
  spec: TopLevelSpec
}

/**
 * Thin wrapper around react-vega VegaLite.
 * Kept separate so it can be lazy-loaded via dynamic import.
 */
export default function VegaChart({ spec }: VegaChartProps) {
  return (
    <VegaLite
      spec={spec}
      actions={false}
      className="w-full"
    />
  )
}

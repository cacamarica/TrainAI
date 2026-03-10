'use client'

import type { DataRow } from '@/types/visualization'

interface MetricCardProps {
  /** Column name to display as the metric value */
  valueField?: string
  /** Column name to display as the metric label */
  labelField?: string
  data: DataRow[]
}

/**
 * Renders the first row of a single-value dataset as a big number KPI card.
 */
export function MetricCard({ valueField, labelField, data }: MetricCardProps) {
  const row = data[0]
  if (!row) return null

  // Auto-detect numeric column if valueField not provided
  const inferredValue = valueField
    ? row[valueField]
    : Object.values(row).find((v) => typeof v === 'number')

  const inferredLabel = labelField
    ? row[labelField]
    : valueField ?? 'Value'

  const formatted =
    typeof inferredValue === 'number'
      ? inferredValue.toLocaleString()
      : String(inferredValue ?? '—')

  return (
    <div className="flex flex-col items-center justify-center py-6 gap-1">
      <span className="text-4xl font-bold text-brand-600 tabular-nums">
        {formatted}
      </span>
      <span className="text-sm text-gray-500">{String(inferredLabel)}</span>
      {data.length > 1 && (
        <span className="text-xs text-gray-400 mt-1">
          +{data.length - 1} more rows
        </span>
      )}
    </div>
  )
}

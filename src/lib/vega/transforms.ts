import type { DataRow } from '@/types/visualization'

/**
 * Sort a dataset by a given column, ascending or descending.
 */
export function sortData(
  data: DataRow[],
  field: string,
  dir: 'asc' | 'desc' = 'asc'
): DataRow[] {
  return [...data].sort((a, b) => {
    const av = a[field]
    const bv = b[field]
    if (av == null) return 1
    if (bv == null) return -1
    if (typeof av === 'number' && typeof bv === 'number') {
      return dir === 'asc' ? av - bv : bv - av
    }
    return dir === 'asc'
      ? String(av).localeCompare(String(bv))
      : String(bv).localeCompare(String(av))
  })
}

/**
 * Derive column definitions from the first row of a dataset.
 */
export function deriveColumns(data: DataRow[]): string[] {
  if (data.length === 0) return []
  return Object.keys(data[0])
}

/**
 * Infer the Vega-Lite field type from a column's first non-null value.
 */
export function inferFieldType(
  data: DataRow[],
  field: string
): 'quantitative' | 'temporal' | 'ordinal' | 'nominal' {
  const sample = data.find((r) => r[field] != null)?.[field]
  if (typeof sample === 'number') return 'quantitative'
  if (typeof sample === 'string' && !isNaN(Date.parse(sample))) return 'temporal'
  return 'nominal'
}

'use client'

import React, { useState } from 'react'
import { deriveColumns, sortData } from '@/lib/vega/transforms'
import type { DataRow } from '@/types/visualization'

interface DataTableProps {
  data: DataRow[]
  maxRows?: number
}

/**
 * Sortable, paginated table for tabular analytics results.
 */
export function DataTable({ data, maxRows = 50 }: DataTableProps) {
  const columns = deriveColumns(data)
  const [sortCol, setSortCol] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(0)

  const sorted = sortCol ? sortData(data, sortCol, sortDir) : data
  const totalPages = Math.ceil(sorted.length / maxRows)
  const visible = sorted.slice(page * maxRows, (page + 1) * maxRows)

  function handleSort(col: string) {
    if (sortCol === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortCol(col)
      setSortDir('asc')
    }
    setPage(0)
  }

  if (data.length === 0) {
    return <p className="text-sm text-gray-400">No data to display.</p>
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            {columns.map((col) => (
              <th
                key={col}
                onClick={() => handleSort(col)}
                className="cursor-pointer whitespace-nowrap px-3 py-2 text-left font-semibold text-gray-600 hover:text-gray-900 select-none"
              >
                {col}
                {sortCol === col && (
                  <span className="ml-1 text-brand-500">
                    {sortDir === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visible.map((row, i) => (
            <tr
              key={i}
              className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
            >
              {columns.map((col) => (
                <td key={col} className="whitespace-nowrap px-3 py-2 text-gray-700">
                  {row[col] == null ? (
                    <span className="text-gray-300">—</span>
                  ) : (
                    String(row[col])
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-2 py-1 rounded border disabled:opacity-40"
          >
            ‹ Prev
          </button>
          <span>
            Page {page + 1} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page === totalPages - 1}
            className="px-2 py-1 rounded border disabled:opacity-40"
          >
            Next ›
          </button>
        </div>
      )}
    </div>
  )
}

'use client'

import { DashboardBuilder } from '@/components/dashboard/DashboardBuilder'

/**
 * Standalone full-page dashboard builder (no chat panel).
 */
export default function BuilderPage() {
  return (
    <div className="flex h-full flex-col overflow-hidden p-6">
      <DashboardBuilder />
    </div>
  )
}

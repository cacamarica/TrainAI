import { NextRequest, NextResponse } from 'next/server'
import { getDashboards, upsertDashboard } from '@/lib/supabase/queries'
import type { Dashboard } from '@/types/dashboard'
import type { ApiResponse } from '@/types/api'

/**
 * GET /api/dashboard
 * Returns all dashboards for the current user.
 */
export async function GET(req: NextRequest) {
  const userId = req.headers.get('x-user-id') ?? 'anonymous'
  try {
    const dashboards = await getDashboards(userId)
    return NextResponse.json<ApiResponse<Dashboard[]>>({
      success: true,
      data: dashboards,
    })
  } catch (err) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: (err as Error).message },
      { status: 500 }
    )
  }
}

/**
 * POST /api/dashboard
 * Creates a new dashboard.
 */
export async function POST(req: NextRequest) {
  const userId = req.headers.get('x-user-id') ?? 'anonymous'
  try {
    const body: Partial<Dashboard> = await req.json()
    const now = new Date()
    const dashboard: Dashboard = {
      id: crypto.randomUUID(),
      name: body.name ?? 'Untitled Dashboard',
      description: body.description,
      panels: body.panels ?? [],
      cols: body.cols ?? 12,
      createdAt: now,
      updatedAt: now,
    }
    const saved = await upsertDashboard(dashboard, userId)
    return NextResponse.json<ApiResponse<Dashboard>>(
      { success: true, data: saved },
      { status: 201 }
    )
  } catch (err) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: (err as Error).message },
      { status: 500 }
    )
  }
}

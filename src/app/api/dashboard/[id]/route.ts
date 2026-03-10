import { NextRequest, NextResponse } from 'next/server'
import {
  getDashboardById,
  upsertDashboard,
  deleteDashboard,
} from '@/lib/supabase/queries'
import type { Dashboard } from '@/types/dashboard'
import type { ApiResponse } from '@/types/api'

interface RouteParams {
  params: { id: string }
}

/** GET /api/dashboard/[id] */
export async function GET(_req: NextRequest, { params }: RouteParams) {
  const userId = _req.headers.get('x-user-id') ?? 'anonymous'
  const dashboard = await getDashboardById(params.id, userId)
  if (!dashboard) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Not found' },
      { status: 404 }
    )
  }
  return NextResponse.json<ApiResponse<Dashboard>>({ success: true, data: dashboard })
}

/** PUT /api/dashboard/[id] */
export async function PUT(req: NextRequest, { params }: RouteParams) {
  const userId = req.headers.get('x-user-id') ?? 'anonymous'
  try {
    const body: Dashboard = await req.json()
    const updated = await upsertDashboard({ ...body, id: params.id }, userId)
    return NextResponse.json<ApiResponse<Dashboard>>({ success: true, data: updated })
  } catch (err) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: (err as Error).message },
      { status: 500 }
    )
  }
}

/** DELETE /api/dashboard/[id] */
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const userId = req.headers.get('x-user-id') ?? 'anonymous'
  try {
    await deleteDashboard(params.id, userId)
    return NextResponse.json<ApiResponse<null>>({ success: true, data: null })
  } catch (err) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: (err as Error).message },
      { status: 500 }
    )
  }
}

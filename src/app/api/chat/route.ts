import { NextRequest, NextResponse } from 'next/server'
import { sendToN8n } from '@/lib/n8n/client'
import type { ChatRequest, ChatApiResponse } from '@/types/chat'
import type { ApiResponse } from '@/types/api'

/**
 * POST /api/chat
 *
 * Body: ChatRequest
 * Returns: ApiResponse<ChatApiResponse>
 *
 * Flow:
 *  1. Parse & validate request
 *  2. Forward message + sessionId to n8n Chat URL
 *  3. Return structured AnalyticsResponse to the frontend
 */
export async function POST(req: NextRequest) {
  try {
    const body: ChatRequest = await req.json()

    if (!body.message?.trim()) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'message is required' },
        { status: 400 }
      )
    }

    const sessionId = body.sessionId ?? crypto.randomUUID()
    const messageId = crypto.randomUUID()

    const analyticsResponse = await sendToN8n(body.message.trim(), sessionId)

    const responsePayload: ChatApiResponse = {
      sessionId,
      messageId,
      response: analyticsResponse,
    }

    return NextResponse.json<ApiResponse<ChatApiResponse>>({
      success: true,
      data: responsePayload,
    })
  } catch (err) {
    console.error('[/api/chat]', err)
    return NextResponse.json<ApiResponse<never>>(
      {
        success: false,
        error: err instanceof Error ? err.message : 'Internal server error',
      },
      { status: 500 }
    )
  }
}

import { createServerSupabaseClient } from './server'
import type { Dashboard, DashboardRow } from '@/types/dashboard'

// ─── Dashboard Queries ────────────────────────────────────────────────────────

export async function getDashboards(userId: string): Promise<Dashboard[]> {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase
    .from('dashboards')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data as DashboardRow[]).map((row) => row.config)
}

export async function getDashboardById(
  id: string,
  userId: string
): Promise<Dashboard | null> {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase
    .from('dashboards')
    .select('*')
    .eq('id', id)
    .eq('user_id', userId)
    .single()

  if (error) return null
  return (data as DashboardRow).config
}

export async function upsertDashboard(
  dashboard: Dashboard,
  userId: string
): Promise<Dashboard> {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase
    .from('dashboards')
    .upsert(
      {
        id: dashboard.id,
        user_id: userId,
        name: dashboard.name,
        description: dashboard.description ?? null,
        config: dashboard,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    )
    .select()
    .single()

  if (error) throw new Error(error.message)
  return (data as DashboardRow).config
}

export async function deleteDashboard(
  id: string,
  userId: string
): Promise<void> {
  const supabase = await createServerSupabaseClient()
  const { error } = await supabase
    .from('dashboards')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)

  if (error) throw new Error(error.message)
}

// ─── Chat History Queries ─────────────────────────────────────────────────────

export async function saveChatMessage(
  sessionId: string,
  userId: string,
  role: string,
  content: string,
  analyticsResponse?: unknown
) {
  const supabase = await createServerSupabaseClient()
  const { error } = await supabase.from('chat_messages').insert({
    session_id: sessionId,
    user_id: userId,
    role,
    content,
    analytics_response: analyticsResponse ?? null,
  })

  if (error) throw new Error(error.message)
}

export async function getChatHistory(
  sessionId: string,
  userId: string,
  limit = 20
) {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase
    .from('chat_messages')
    .select('role, content')
    .eq('session_id', sessionId)
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
    .limit(limit)

  if (error) throw new Error(error.message)
  return data as Array<{ role: string; content: string }>
}

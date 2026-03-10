import type { VisualizationSpec, DataRow } from './visualization'

// ─── Dashboard Panel ──────────────────────────────────────────────────────────

export interface DashboardPanel {
  id: string
  title: string
  /** The natural-language question that generated this panel */
  query: string
  /** Cached dataset */
  data: DataRow[]
  visualization: VisualizationSpec
  summary: string
  /** react-grid-layout position/size */
  layout: GridLayout
  createdAt: Date
  updatedAt: Date
}

export interface GridLayout {
  /** Column offset (0-based) */
  x: number
  /** Row offset (0-based, in grid units) */
  y: number
  /** Width in grid columns */
  w: number
  /** Height in grid rows */
  h: number
  /** Minimum width */
  minW?: number
  /** Minimum height */
  minH?: number
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export interface Dashboard {
  id: string
  name: string
  description?: string
  panels: DashboardPanel[]
  /** Number of grid columns (default 12) */
  cols: number
  createdAt: Date
  updatedAt: Date
}

// ─── Supabase Stored Shape ─────────────────────────────────────────────────────

export interface DashboardRow {
  id: string
  user_id: string
  name: string
  description: string | null
  config: Dashboard
  created_at: string
  updated_at: string
}

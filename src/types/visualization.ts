// ─── Visualization Spec ──────────────────────────────────────────────────────

export type ChartType = 'line' | 'bar' | 'pie' | 'scatter' | 'table' | 'metric'

export interface VisualizationSpec {
  /** Chart type understood by ChartRenderer */
  chart: ChartType
  /** Column name mapped to the x-axis */
  x?: string
  /** Column name (or expression) mapped to the y-axis */
  y?: string
  /** Optional column used for colour series / grouping */
  series?: string
  /** Optional human-readable axis labels */
  xLabel?: string
  yLabel?: string
  /** Optional colour scheme override (Vega-Lite named schemes) */
  colorScheme?: string
  /** Pass-through extra Vega-Lite encoding overrides */
  encodingOverrides?: Record<string, unknown>
}

// ─── API Response Shapes ─────────────────────────────────────────────────────

export type DataRow = Record<string, string | number | boolean | null>

export interface VisualizationResponse {
  type: 'visualization'
  summary: string
  data: DataRow[]
  visualization: VisualizationSpec
}

export interface MessageResponse {
  type: 'message'
  message: string
}

export type AnalyticsResponse = VisualizationResponse | MessageResponse

// ─── Runtime Guards ──────────────────────────────────────────────────────────

export function isVisualizationResponse(
  r: AnalyticsResponse
): r is VisualizationResponse {
  return r.type === 'visualization'
}

export function isMessageResponse(r: AnalyticsResponse): r is MessageResponse {
  return r.type === 'message'
}

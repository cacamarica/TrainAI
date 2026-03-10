import type { TopLevelSpec } from 'vega-lite'
import type { VisualizationSpec, DataRow } from '@/types/visualization'

/**
 * Convert our internal VisualizationSpec + dataset into a Vega-Lite TopLevelSpec
 * ready to be handed to <VegaLite> or <Vega>.
 */
export function buildVegaLiteSpec(
  spec: VisualizationSpec,
  data: DataRow[],
  width: number | 'container' = 'container',
  height = 300
): TopLevelSpec {
  const base = {
    $schema: 'https://vega.github.io/schema/vega-lite/v5.json',
    width,
    height,
    data: { values: data },
  } as const

  switch (spec.chart) {
    case 'line':
      return {
        ...base,
        mark: { type: 'line', point: true },
        encoding: {
          x: { field: spec.x!, type: 'temporal', title: spec.xLabel ?? spec.x },
          y: { field: spec.y!, type: 'quantitative', title: spec.yLabel ?? spec.y },
          ...(spec.series ? { color: { field: spec.series, type: 'nominal' } } : {}),
          ...spec.encodingOverrides,
        },
      } as TopLevelSpec

    case 'bar':
      return {
        ...base,
        mark: 'bar',
        encoding: {
          x: { field: spec.x!, type: 'ordinal', title: spec.xLabel ?? spec.x },
          y: { field: spec.y!, type: 'quantitative', title: spec.yLabel ?? spec.y },
          ...(spec.series
            ? { color: { field: spec.series, type: 'nominal' } }
            : {}),
          ...spec.encodingOverrides,
        },
      } as TopLevelSpec

    case 'pie':
      return {
        ...base,
        mark: { type: 'arc', innerRadius: 0 },
        encoding: {
          theta: { field: spec.y!, type: 'quantitative' },
          color: { field: spec.x!, type: 'nominal' },
          ...spec.encodingOverrides,
        },
      } as TopLevelSpec

    case 'scatter':
      return {
        ...base,
        mark: 'point',
        encoding: {
          x: { field: spec.x!, type: 'quantitative', title: spec.xLabel ?? spec.x },
          y: { field: spec.y!, type: 'quantitative', title: spec.yLabel ?? spec.y },
          ...(spec.series ? { color: { field: spec.series, type: 'nominal' } } : {}),
          ...spec.encodingOverrides,
        },
      } as TopLevelSpec

    // 'table' and 'metric' are handled by dedicated React components
    default:
      return base as unknown as TopLevelSpec
  }
}

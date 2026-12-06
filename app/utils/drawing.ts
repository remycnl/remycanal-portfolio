export type Point = [number, number]
export type Stroke = Point[]
export type WeightedStroke = { points: Stroke; width: number }
export type DrawingStroke = Stroke | WeightedStroke
export type Drawing = DrawingStroke[]

export const MAX_STROKES = 50
export const MAX_POINTS = 500
export const DEFAULT_STROKE_WIDTH = 7
export const MIN_STROKE_WIDTH = 3
export const MAX_STROKE_WIDTH = 100

function isLegacyStroke(stroke: DrawingStroke): stroke is Stroke {
  return Array.isArray(stroke)
}

export function getStrokeWidth(stroke: DrawingStroke): number {
  return isLegacyStroke(stroke) ? DEFAULT_STROKE_WIDTH : stroke.width
}

export function strokeToPath(stroke: DrawingStroke): string {
  const points = (isLegacyStroke(stroke) ? stroke : stroke.points).filter(
    (point) =>
      Array.isArray(point) &&
      point.length === 2 &&
      point.every((coordinate) => Number.isFinite(coordinate)),
  )
  if (!points.length) return ''
  if (points.length === 1) return `M${points[0][0]} ${points[0][1]}h0.01`

  const path = [`M${points[0][0]} ${points[0][1]}`]
  for (let i = 0; i < points.length - 1; i++) {
    const from = points[i]
    const to = points[i + 1]
    const before = points[i - 1] ?? from
    const after = points[i + 2] ?? to
    const control1: [number, number] = [
      from[0] + (to[0] - before[0]) / 6,
      from[1] + (to[1] - before[1]) / 6,
    ]
    const control2: [number, number] = [
      to[0] - (after[0] - from[0]) / 6,
      to[1] - (after[1] - from[1]) / 6,
    ]

    path.push(
      `C${control1[0]} ${control1[1]} ${control2[0]} ${control2[1]} ${to[0]} ${to[1]}`,
    )
  }
  return path.join('')
}

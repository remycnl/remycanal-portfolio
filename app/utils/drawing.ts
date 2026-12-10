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

/** Garde runtime : les dessins viennent de l'API, un point mal formé ne doit jamais casser le rendu. */
function isPoint(point: unknown): point is Point {
	return (
		Array.isArray(point) &&
		point.length === 2 &&
		point.every((coordinate) => Number.isFinite(coordinate))
	)
}

export function getStrokeWidth(stroke: DrawingStroke): number {
	return isLegacyStroke(stroke) ? DEFAULT_STROKE_WIDTH : stroke.width
}

/** Trait lissé : courbe de Bézier passant par chaque point (Catmull-Rom converti en cubiques). */
export function strokeToPath(stroke: DrawingStroke): string {
	const points = (isLegacyStroke(stroke) ? stroke : stroke.points).filter(isPoint)

	const first = points[0]
	if (!first) return ""
	if (points.length === 1) return `M${first[0]} ${first[1]}h0.01`

	const path = [`M${first[0]} ${first[1]}`]

	for (let i = 0; i < points.length - 1; i++) {
		const from = points[i]
		const to = points[i + 1]
		if (!from || !to) continue

		const before = points[i - 1] ?? from
		const after = points[i + 2] ?? to

		const c1x = from[0] + (to[0] - before[0]) / 6
		const c1y = from[1] + (to[1] - before[1]) / 6
		const c2x = to[0] - (after[0] - from[0]) / 6
		const c2y = to[1] - (after[1] - from[1]) / 6

		path.push(`C${c1x} ${c1y} ${c2x} ${c2y} ${to[0]} ${to[1]}`)
	}

	return path.join("")
}

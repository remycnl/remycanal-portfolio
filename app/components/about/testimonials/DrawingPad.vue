<script setup lang="ts">
import type { Drawing, Point, Stroke } from "~/utils/drawing"

const { t } = useI18n()

const BOARD = 1000
const MIN_DISTANCE = 4
const MAX_UNDO_STEPS = 20

const TOOL_CLASS = [
	"inline-flex h-9 items-center gap-2 rounded-full bg-white/8 px-4 text-sm text-white/80 lg:w-full lg:justify-center",
	"transition-colors duration-200 motion-reduce:transition-none",
	"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
	"enabled:hover:bg-white/15 enabled:hover:text-white disabled:opacity-35",
].join(" ")

const strokes = defineModel<Drawing>({ default: () => [] })

const patternId = useId()
const surface = useTemplateRef<HTMLElement>("surface")
const livePath = useTemplateRef<SVGPathElement>("livePath")
const cursor = useTemplateRef<SVGCircleElement>("cursor")
const drawing = ref(false)
const brushWidth = ref(DEFAULT_STROKE_WIDTH)
const history = shallowRef<Drawing[]>([])

const canUndo = computed(() => history.value.length > 0)
const full = computed(() => strokes.value.length >= MAX_STROKES)
const paths = computed(() =>
	strokes.value.map((s) => ({ d: strokeToPath(s), width: getStrokeWidth(s) }))
)
const cursorStrokeWidth = computed(() => Math.min(2, brushWidth.value / 4))
const cursorRadius = computed(() => (brushWidth.value - cursorStrokeWidth.value) / 2)
const brushPreview = computed(() => {
	const range = MAX_STROKE_WIDTH - MIN_STROKE_WIDTH || 1
	return Math.round(4 + ((brushWidth.value - MIN_STROKE_WIDTH) / range) * 16)
})

let pointer: { id: number; type: string } | null = null
let points: Stroke = []
let width: number = DEFAULT_STROKE_WIDTH
let before: Drawing = []
let working: Drawing = []
let frame = 0

function toPoint(e: PointerEvent, rect: DOMRect): Point {
	const scale = (value: number, size: number) =>
		Math.round(Math.min(BOARD, Math.max(0, (value / (size || 1)) * BOARD)))
	return [
		scale(e.clientX - rect.left, rect.width),
		scale(e.clientY - rect.top, rect.height),
	]
}

function moveCursor(point: Point | null) {
	const el = cursor.value
	if (!el) return
	el.style.display = point ? "" : "none"
	if (!point) return
	el.setAttribute("cx", String(point[0]))
	el.setAttribute("cy", String(point[1]))
}

function paint() {
	frame = 0
	livePath.value?.setAttribute("d", points.length ? strokeToPath(points) : "")
	moveCursor(points[points.length - 1] ?? null)
}

function saveUndoState(state: Drawing) {
	history.value = [...history.value.slice(-(MAX_UNDO_STEPS - 1)), state]
}

function commit() {
	if (!points.length) return
	working = [...working, { points, width }]
	strokes.value = working
}

function start(e: PointerEvent) {
	let base = strokes.value
	if (pointer) {
		if (!e.isPrimary || e.pointerType !== pointer.type) return
		finish()
		base = working
	}
	const el = surface.value
	if (!el || e.button !== 0 || base.length >= MAX_STROKES) return
	e.preventDefault()
	el.setPointerCapture(e.pointerId)

	pointer = { id: e.pointerId, type: e.pointerType }
	before = working = base
	width = brushWidth.value
	points = [toPoint(e, el.getBoundingClientRect())]
	livePath.value?.setAttribute("stroke-width", String(width))
	drawing.value = true
	paint()
}

function move(e: PointerEvent) {
	if (!surface.value) return
	const rect = surface.value.getBoundingClientRect()
	if (!pointer) {
		if (e.pointerType === "mouse") moveCursor(toPoint(e, rect))
		return
	}
	if (e.pointerId !== pointer.id) return

	const events = e.getCoalescedEvents?.() ?? []
	for (const event of events.length ? events : [e]) {
		const point = toPoint(event, rect)
		const last = points[points.length - 1]!
		if (Math.hypot(point[0] - last[0], point[1] - last[1]) < MIN_DISTANCE) continue
		points.push(point)
		if (points.length < MAX_POINTS) continue
		commit()
		points = [point]
		if (working.length >= MAX_STROKES) {
			points = []
			return finish()
		}
	}
	frame ||= requestAnimationFrame(paint)
}

function finish() {
	if (!pointer) return
	const { type } = pointer
	pointer = null
	cancelAnimationFrame(frame)
	frame = 0
	commit()
	if (working !== before) saveUndoState(before)
	points = []
	livePath.value?.setAttribute("d", "")
	if (type !== "mouse") moveCursor(null)
	drawing.value = false
}

function end(e: PointerEvent) {
	if (e.pointerId !== pointer?.id) return
	const touch = pointer.type === "touch"
	finish()
	const el = document.activeElement
	if (touch && el instanceof HTMLElement && el.matches("input, textarea")) el.blur()
}

function leave() {
	if (!pointer) moveCursor(null)
}

function undo() {
	const previous = history.value.at(-1)
	if (pointer || !previous) return
	history.value = history.value.slice(0, -1)
	strokes.value = previous
}

function clear() {
	if (pointer || !strokes.value.length) return
	saveUndoState(strokes.value)
	strokes.value = []
}

onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>

<template>
	<div class="lg:@container-size">
		<div
			class="isolate flex flex-col gap-3 rounded-xl bg-black p-3 outline-[3px] outline-offset-0 transition-[outline-color] duration-200 motion-reduce:transition-none sm:gap-4 sm:p-4 lg:h-full lg:w-full lg:flex-row"
			:class="drawing ? 'outline-white' : 'outline-transparent'"
		>
			<div
				ref="surface"
				class="relative aspect-square w-full shrink-0 cursor-crosshair touch-none rounded-lg bg-white/4 transition-colors duration-200 select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] hover:bg-white/6 motion-reduce:transition-none max-lg:max-w-[min(100%,60svh)] max-lg:self-center lg:size-[min(calc(100cqh-2rem),calc(100cqw-10rem))]"
				@pointerdown="start"
				@pointermove="move"
				@pointerup="end"
				@pointercancel="end"
				@lostpointercapture="end"
				@pointerleave="leave"
				@touchstart.prevent
				@touchmove.prevent
				@contextmenu.prevent
			>
				<svg
					class="[&_path]:stroke-lime pointer-events-none block size-full [&_path]:fill-none [&_path]:[stroke-linecap:round] [&_path]:[stroke-linejoin:round]"
					viewBox="0 0 1000 1000"
					role="img"
					:aria-label="t('note.pad.area')"
				>
					<defs>
						<pattern :id="patternId" width="50" height="50" patternUnits="userSpaceOnUse">
							<circle cx="25" cy="25" r="2.2" class="fill-white/18" />
						</pattern>
					</defs>
					<rect width="1000" height="1000" :fill="`url(#${patternId})`" />
					<path
						v-for="(path, i) in paths"
						:key="i"
						:d="path.d"
						:stroke-width="path.width"
					/>
					<path ref="livePath" />
					<circle
						ref="cursor"
						style="display: none"
						class="fill-lime/35 stroke-lime"
						:r="cursorRadius"
						:stroke-width="cursorStrokeWidth"
					/>
				</svg>

				<p
					v-if="!strokes.length && !drawing"
					class="font-vg5000 pointer-events-none absolute inset-0 grid place-items-center text-sm text-white/60"
					aria-hidden="true"
				>
					{{ t("note.pad.placeholder") }}
				</p>
				<span
					v-if="full"
					class="pointer-events-none absolute inset-x-0 bottom-2 text-center text-xs text-white/60"
					role="status"
					>{{ t("note.pad.full") }}</span
				>
			</div>

			<div
				class="flex flex-wrap items-center gap-2 lg:min-w-28 lg:flex-1 lg:flex-col lg:flex-nowrap lg:items-stretch"
			>
				<button :class="TOOL_CLASS" type="button" :disabled="!canUndo" @click="undo">
					<svg
						class="size-4"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="M9 14 4 9l5-5" />
						<path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
					</svg>
					{{ t("note.pad.undo") }}
				</button>

				<button
					:class="TOOL_CLASS"
					type="button"
					:disabled="!strokes.length"
					@click="clear"
				>
					<svg
						class="size-4"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path
							d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3"
						/>
					</svg>
					{{ t("note.pad.clear") }}
				</button>

				<label
					class="ml-auto flex items-center gap-3 lg:mt-auto lg:ml-0 lg:flex-col lg:items-stretch lg:gap-2"
				>
					<span class="flex items-center justify-between gap-3">
						<span class="text-xs text-white/50 max-lg:sr-only">{{
							t("note.pad.thickness")
						}}</span>
						<span class="grid size-6 place-items-center" aria-hidden="true">
							<span
								class="bg-lime rounded-full transition-[width,height] duration-150 motion-reduce:transition-none"
								:style="{ width: `${brushPreview}px`, height: `${brushPreview}px` }"
							/>
						</span>
					</span>
					<input
						v-model.number="brushWidth"
						class="accent-lime w-24 cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:w-full"
						type="range"
						:min="MIN_STROKE_WIDTH"
						:max="MAX_STROKE_WIDTH"
						step="1"
					/>
				</label>
			</div>
		</div>
	</div>
</template>

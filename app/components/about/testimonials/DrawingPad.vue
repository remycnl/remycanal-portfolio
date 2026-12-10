<script setup lang="ts">
import type { Drawing, Point, Stroke } from '~/utils/drawing'

const BOARD = 1000
const MIN_DISTANCE = 4
const MAX_UNDO_STEPS = 20

const TOOL_CLASS = [
  'inline-flex h-9 items-center gap-2 rounded-full bg-white/8 px-4 text-sm text-white/80 lg:w-full lg:justify-center',
  'transition-colors duration-200 motion-reduce:transition-none',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
  'enabled:hover:bg-white/15 enabled:hover:text-white disabled:opacity-35',
].join(' ')

const strokes = defineModel<Drawing>({ default: () => [] })

const patternId = useId()
const svg = ref<SVGSVGElement | null>(null)
const current = ref<Stroke | null>(null)
const pointerPosition = ref<Point | null>(null)
const pointerDown = ref(false)
const brushWidth = ref(DEFAULT_STROKE_WIDTH)
const currentWidth = ref(DEFAULT_STROKE_WIDTH)
const history = ref<Drawing[]>([])

const canUndo = computed(() => history.value.length > 0)
const full = computed(() => strokes.value.length >= MAX_STROKES)
const cursorStrokeWidth = computed(() => Math.min(2, brushWidth.value / 4))
const cursorRadius = computed(() => (brushWidth.value - cursorStrokeWidth.value) / 2)

const brushPreview = computed(() => {
  const range = MAX_STROKE_WIDTH - MIN_STROKE_WIDTH || 1
  return Math.round(4 + ((brushWidth.value - MIN_STROKE_WIDTH) / range) * 16)
})

let pointerLeftSurface = false

const clamp = (value: number) => Math.min(BOARD, Math.max(0, value))

function toPoint(e: PointerEvent): Point {
  const rect = svg.value?.getBoundingClientRect()
  if (!rect?.width || !rect.height) return [0, 0]
  return [
    Math.round(clamp(((e.clientX - rect.left) / rect.width) * BOARD)),
    Math.round(clamp(((e.clientY - rect.top) / rect.height) * BOARD)),
  ]
}

function saveUndoState() {
  history.value = [...history.value.slice(-(MAX_UNDO_STEPS - 1)), strokes.value]
}

function start(e: PointerEvent) {
  if (full.value) return
  e.preventDefault()
  svg.value?.setPointerCapture(e.pointerId)

  const point = toPoint(e)
  pointerDown.value = true
  pointerPosition.value = point
  currentWidth.value = brushWidth.value
  current.value = [point]
}

function move(e: PointerEvent) {
  const point = toPoint(e)
  pointerPosition.value = point
  if (!current.value) return

  const last = current.value[current.value.length - 1]
  if (!last || Math.hypot(point[0] - last[0], point[1] - last[1]) < MIN_DISTANCE) return

  current.value = [...current.value, point]
  if (current.value.length >= MAX_POINTS) end()
}

function end() {
  if (current.value) {
    saveUndoState()
    strokes.value = [...strokes.value, { points: current.value, width: currentWidth.value }]
    current.value = null
  }
  pointerDown.value = false
  if (pointerLeftSurface) pointerPosition.value = null
}

function enterSurface() {
  pointerLeftSurface = false
}

function leaveSurface() {
  pointerLeftSurface = true
  if (!pointerDown.value) pointerPosition.value = null
}

function undo() {
  const previous = history.value.at(-1)
  if (!previous) return
  history.value = history.value.slice(0, -1)
  strokes.value = previous
}

function clear() {
  if (!strokes.value.length) return
  saveUndoState()
  strokes.value = []
}
</script>

<template>
  <div class="lg:@container-size">
    <div
      class="isolate flex flex-col gap-3 rounded-xl bg-black p-3 outline-[3px] outline-offset-0 transition-[outline-color] duration-200 sm:gap-4 sm:p-4 motion-reduce:transition-none lg:h-full lg:w-full lg:flex-row"
      :class="pointerDown ? 'outline-white' : 'outline-transparent'"
    >
      <div
        class="relative aspect-square w-full shrink-0 lg:size-[min(calc(100cqh-2rem),calc(100cqw-10rem))]"
      >
        <svg
          ref="svg"
          class="block size-full cursor-crosshair touch-none rounded-lg bg-white/4 transition-colors duration-200 select-none hover:bg-white/6 motion-reduce:transition-none [&_path]:pointer-events-none [&_path]:fill-none [&_path]:stroke-lime [&_path]:[stroke-linecap:round] [&_path]:[stroke-linejoin:round]"
          viewBox="0 0 1000 1000"
          role="img"
          aria-label="Drawing area. Draw with your mouse or finger."
          @pointerdown="start"
          @pointermove="move"
          @pointerup="end"
          @pointercancel="end"
          @lostpointercapture="end"
          @pointerenter="enterSurface"
          @pointerleave="leaveSurface"
        >
          <defs>
            <pattern :id="patternId" width="50" height="50" patternUnits="userSpaceOnUse">
              <circle cx="25" cy="25" r="2.2" class="fill-white/18" />
            </pattern>
          </defs>
          <rect width="1000" height="1000" class="pointer-events-none" :fill="`url(#${patternId})`" />

          <path
            v-for="(stroke, i) in strokes"
            :key="i"
            :d="strokeToPath(stroke)"
            :stroke-width="getStrokeWidth(stroke)"
          />
          <path v-if="current" :d="strokeToPath(current)" :stroke-width="currentWidth" />
          <circle
            v-if="pointerPosition"
            class="pointer-events-none fill-lime/35 stroke-lime"
            :cx="pointerPosition[0]"
            :cy="pointerPosition[1]"
            :r="cursorRadius"
            :stroke-width="cursorStrokeWidth"
          />
        </svg>

        <p
          v-if="!strokes.length && !current"
          class="font-vg5000 pointer-events-none absolute inset-0 grid place-items-center text-sm text-white/60"
          aria-hidden="true"
        >
          <span class="inline-flex items-center gap-3">
            <svg
              class="size-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="m4 20 1-4L16.5 4.5a2 2 0 0 1 3 3L8 19l-4 1Z" />
            </svg>
            Draw something here
          </span>
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2 lg:min-w-28 lg:flex-1 lg:flex-col lg:flex-nowrap lg:items-stretch">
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
          Undo
        </button>

        <button :class="TOOL_CLASS" type="button" :disabled="!strokes.length" @click="clear">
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
            <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3" />
          </svg>
          Clear
        </button>

        <span v-if="full" class="text-xs text-white/50" role="status">Drawing is full</span>

        <label class="ml-auto flex items-center gap-3 lg:mt-auto lg:ml-0 lg:flex-col lg:items-stretch lg:gap-2">
          <span class="flex items-center justify-between gap-3">
            <span class="text-xs text-white/50 max-lg:sr-only">Thickness</span>
            <span class="grid size-6 place-items-center" aria-hidden="true">
              <span
                class="rounded-full bg-lime transition-[width,height] duration-150 motion-reduce:transition-none"
                :style="{ width: `${brushPreview}px`, height: `${brushPreview}px` }"
              />
            </span>
          </span>
          <input
            v-model.number="brushWidth"
            class="w-24 accent-lime focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:w-full"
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
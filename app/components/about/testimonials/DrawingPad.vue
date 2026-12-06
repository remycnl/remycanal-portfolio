<script setup lang="ts">
import type { Drawing, Point, Stroke } from '~/utils/drawing'
import {
  DEFAULT_STROKE_WIDTH,
  getStrokeWidth,
  MAX_POINTS,
  MAX_STROKE_WIDTH,
  MAX_STROKES,
  MIN_STROKE_WIDTH,
  strokeToPath,
} from '~/utils/drawing'

const strokes = defineModel<Drawing>({ default: () => [] })

const svg = ref<SVGSVGElement | null>(null)
const current = ref<Stroke | null>(null)
const pointerPosition = ref<Point | null>(null)
const pointerDown = ref(false)
const brushWidth = ref(DEFAULT_STROKE_WIDTH)
const currentWidth = ref(DEFAULT_STROKE_WIDTH)
const history = ref<Drawing[]>([])
const canUndo = computed(() => history.value.length > 0)
const cursorStrokeWidth = computed(() => Math.min(2, brushWidth.value / 4))
const cursorRadius = computed(() => (brushWidth.value - cursorStrokeWidth.value) / 2)
const full = computed(() => strokes.value.length >= MAX_STROKES)

const MAX_UNDO_STEPS = 20
const TOOL_CLASS =
  'rounded-full border border-white/20 px-4 py-1.5 text-sm text-white/80 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime enabled:hover:border-lime enabled:hover:text-lime disabled:opacity-35 motion-reduce:transition-none'
let pointerLeftSurface = false

function toPoint(e: PointerEvent): Point {
  const element = svg.value
  if (!element) return [0, 0]
  const r = element.getBoundingClientRect()
  if (!r.width || !r.height) return [0, 0]
  const x = Math.min(1000, Math.max(0, ((e.clientX - r.left) / r.width) * 1000))
  const y = Math.min(1000, Math.max(0, ((e.clientY - r.top) / r.height) * 1000))
  return [Math.round(x), Math.round(y)]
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
  if (!last || Math.hypot(point[0] - last[0], point[1] - last[1]) < 4) return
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
  const previous = history.value.pop()
  if (previous) strokes.value = previous
}

function clear() {
  if (!strokes.value.length) return
  saveUndoState()
  strokes.value = []
}
</script>

<template>
  <div class="grid gap-4">
    <svg
      ref="svg"
      class="block aspect-square w-full cursor-crosshair touch-none rounded-2xl border border-white/15 bg-white/3 transition-colors duration-200 select-none hover:border-white/30 motion-reduce:transition-none [&_path]:pointer-events-none [&_path]:fill-none [&_path]:stroke-lime [&_path]:[stroke-linecap:round] [&_path]:[stroke-linejoin:round]"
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

    <div class="flex flex-wrap items-center gap-x-3 gap-y-3">
      <button :class="TOOL_CLASS" type="button" :disabled="!canUndo" @click="undo">Undo</button>
      <button :class="TOOL_CLASS" type="button" :disabled="!strokes.length" @click="clear">Clear</button>
      <span v-if="full" class="text-sm text-white/50">Drawing is full</span>

      <label class="ml-auto flex items-center gap-3 text-sm text-white/50">
        <span>Thickness</span>
        <input
          v-model.number="brushWidth"
          class="w-28 accent-lime"
          type="range"
          :min="MIN_STROKE_WIDTH"
          :max="MAX_STROKE_WIDTH"
          step="1"
        />
      </label>
    </div>
  </div>
</template>
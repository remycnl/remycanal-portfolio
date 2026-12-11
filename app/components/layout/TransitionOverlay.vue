<template>
	<div
		ref="rootRef"
		class="transition-overlay"
		:class="{ 'transition-overlay--active': active }"
	>
		<canvas ref="canvasRef" class="transition-overlay__canvas" />
	</div>
</template>

<script setup lang="ts">
import type {
	Breakpoint,
	PixelWipeColors,
	ResolvedPixelWipeDirection,
	ResponsivePixelWipeDirection,
} from "@/types/pixel-wipe"
import { readThemeColor } from "@/utils/theme/readThemeColor"

defineOptions({ name: "TransitionOverlay" })

interface TransitionOverlayProps {
	/** Solid color the wave settles into. Accepts a literal color, a bare CSS var name (`--color-orange-500`), or `var(--...)`. Falls back to `--color-white` when omitted. */
	baseColor?: string
	/** Color used for the cell fill and outline during the sweep. Accepts a literal color, a bare CSS var name (`--color-orange-500`), or `var(--...)`. Falls back to `--color-lime` when omitted. */
	accentColor?: string
	/**
	 * Sweep direction for the grid wave. `auto` follows viewport: left-to-right on
	 * desktop, top-to-bottom on mobile. A single value (e.g. `right`) applies to
	 * every breakpoint; pass `{ mobile, desktop }` to use a different direction
	 * per breakpoint. Falls back to `auto` when omitted.
	 */
	direction?: ResponsivePixelWipeDirection
}

const props = defineProps<TransitionOverlayProps>()

const { $gsap } = useNuxtApp()

const rootRef = useTemplateRef<HTMLDivElement>("rootRef")
const canvasRef = useTemplateRef<HTMLCanvasElement>("canvasRef")
const active = ref(false)
const transitionActive = usePageTransitionActive()
const covered = usePageCovered()

const DESKTOP_BREAKPOINT = 1024
const CELL_SIZE: Record<Breakpoint, number> = {
	mobile: 44,
	desktop: 72,
}
const COVER_DURATION = 780
const REVEAL_DURATION = 860

const MAX_CANVAS_PIXELS = Number.POSITIVE_INFINITY

let engine: ReturnType<typeof createPixelWipeEngine> | null = null
let resizeTimeout: ReturnType<typeof setTimeout> | null = null
let activeColors: PixelWipeColors | null = null
let activeDirection: ResolvedPixelWipeDirection | null = null
let stopJankWatch: (() => void) | null = null

/* ───────────────────────── Diagnostic de jank (dev uniquement) ───────────────────────── */

type Phase =
	| "idle"
	| "cover"
	| "cover-paint"
	| "page-swap"
	| "stable-wait"
	| "reveal"
	| "reveal-paint"

interface LoafScript {
	invoker?: string
	invokerType?: string
	sourceURL?: string
	sourceFunctionName?: string
	duration: number
	forcedStyleAndLayoutDuration?: number
}

interface LoafEntry extends PerformanceEntry {
	renderStart?: number
	styleAndLayoutStart?: number
	paintTime?: number
	presentationTime?: number
	blockingDuration?: number
	scripts?: LoafScript[]
}

let phase: Phase = "idle"

const ms = (value: number) => Math.round(value)

function summarize(entry: LoafEntry) {
	const {
		startTime,
		duration,
		renderStart,
		styleAndLayoutStart,
		paintTime,
		presentationTime,
	} = entry

	return {
		phase,
		total: ms(duration),
		beforeRender: renderStart ? ms(renderStart - startTime) : null,
		raf:
			renderStart && styleAndLayoutStart ? ms(styleAndLayoutStart - renderStart) : null,
		styleLayout:
			styleAndLayoutStart && paintTime ? ms(paintTime - styleAndLayoutStart) : null,
		presentLatency:
			paintTime && presentationTime ? ms(presentationTime - paintTime) : null,
		scripts: (entry.scripts ?? []).map((script) => {
			const source = `${script.sourceURL ?? ""}${
				script.sourceFunctionName ? `#${script.sourceFunctionName}` : ""
			}`
			return `${script.invokerType ?? ""} ${script.invoker ?? ""} ${source} ${ms(
				script.duration
			)}ms (layout forcé ${ms(script.forcedStyleAndLayoutDuration ?? 0)}ms)`.trim()
		}),
	}
}

function watchJank(): () => void {
	if (!import.meta.dev || typeof PerformanceObserver === "undefined") return () => {}

	const type = PerformanceObserver.supportedEntryTypes?.includes("long-animation-frame")
		? "long-animation-frame"
		: "longtask"

	const store = ((
		window as unknown as { __transitionJank?: unknown[] }
	).__transitionJank ??= [])

	try {
		const observer = new PerformanceObserver((list) => {
			for (const entry of list.getEntries()) {
				const row = summarize(entry as LoafEntry)
				store.push(row)
				// console.warn(`[transition] ${JSON.stringify(row)}`)
			}
		})
		observer.observe({ type })
		return () => observer.disconnect()
	} catch {
		return () => {}
	}
}

/* ─────────────────────────────────────────────────────────────────────────────────────── */

function currentBreakpoint(): Breakpoint {
	return window.innerWidth >= DESKTOP_BREAKPOINT ? "desktop" : "mobile"
}

function resolveColors(): PixelWipeColors {
	return {
		base: readThemeColor(props.baseColor, "oklch(0.937 0 0)"),
		accent: readThemeColor(props.accentColor, "oklch(0.928 0.2202 125)"),
	}
}

function resolveDirection(): ResolvedPixelWipeDirection {
	const direction = props.direction ?? "auto"
	if (typeof direction === "object") return direction[currentBreakpoint()]
	if (direction !== "auto") return direction
	return currentBreakpoint() === "desktop" ? "left" : "top"
}

function debouncedResize() {
	if (resizeTimeout) clearTimeout(resizeTimeout)
	resizeTimeout = setTimeout(() => engine?.resize(), 80)
}

async function cover(done: () => void) {
	active.value = true
	transitionActive.value = true
	stopJankWatch?.()
	stopJankWatch = watchJank()

	activeColors = resolveColors()
	activeDirection = resolveDirection()

	phase = "cover"
	await engine?.run({
		mode: "in",
		direction: activeDirection,
		colors: activeColors,
		duration: COVER_DURATION,
	})

	phase = "cover-paint"
	await waitForPaint()

	phase = "page-swap"
	covered.value = true
	done()
}

async function reveal(done: () => void) {
	const colors = activeColors ?? resolveColors()
	const direction = activeDirection ?? resolveDirection()

	phase = "stable-wait"
	await waitForStablePage()

	covered.value = false

	phase = "reveal"
	await engine?.run({
		mode: "out",
		direction,
		colors,
		duration: REVEAL_DURATION,
	})

	phase = "reveal-paint"
	await waitForPaint()

	active.value = false
	transitionActive.value = false
	activeColors = null
	activeDirection = null
	phase = "idle"
	stopJankWatch?.()
	stopJankWatch = null
	done()
}

onMounted(() => {
	engine = createPixelWipeEngine({
		gsap: $gsap,
		getCanvas: () => canvasRef.value,
		getSize: () => {
			const rect = rootRef.value?.getBoundingClientRect()
			return { width: rect?.width ?? 0, height: rect?.height ?? 0 }
		},
		cellSize: () => CELL_SIZE[currentBreakpoint()],
		maxPixels: MAX_CANVAS_PIXELS,
	})
	engine.resize()
	window.addEventListener("resize", debouncedResize)
})

onUnmounted(() => {
	window.removeEventListener("resize", debouncedResize)
	if (resizeTimeout) clearTimeout(resizeTimeout)
	stopJankWatch?.()
	engine?.destroy()
})

defineExpose({ cover, reveal })
</script>

<style scoped>
.transition-overlay {
	position: fixed;
	inset: 0;
	z-index: 9999;
	pointer-events: none;
}
.transition-overlay--active {
	pointer-events: auto;
}
.transition-overlay__canvas {
	position: absolute;
	inset: 0;
	display: block;
	width: 100%;
	height: 100%;
}
</style>

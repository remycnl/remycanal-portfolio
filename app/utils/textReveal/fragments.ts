import { DECO_CLASS, LAYER_CLASS, LINE_CLASS, PROBE_CLASS } from "./config"
import {
	boxOf,
	createStyleCache,
	createTextWalker,
	measureTextNode,
	readTextStyle,
	sameLinePieces,
} from "./text"
import { BAND_PAD_EM, wipeClip } from "./wave"
import type {
	Anchor,
	Decoration,
	Fragment,
	Layer,
	Linear,
	TextBlock,
	TextStyle,
	Word,
} from "./types"

const COLLAPSIBLE_SPACES = /[ \t\n\r\f]+/g
const PROBE_SPAN = 100
const LINEAR_EPSILON = 1e-6
const LAYOUT_UNIT = 64

const IDENTITY: Linear = { a: 1, b: 0, c: 0, d: 1 }

function createSpan(className: string, text?: string): HTMLSpanElement {
	const span = document.createElement("span")
	span.className = className
	if (text !== undefined) span.textContent = text
	return span
}

function createProbe(x: number, y: number): HTMLSpanElement {
	const probe = createSpan(PROBE_CLASS)
	probe.style.left = `${x}px`
	probe.style.top = `${y}px`
	return probe
}

function createDecoration(text: string, decorations: Decoration[], shadow: string) {
	const el = createSpan(DECO_CLASS)
	const holders: HTMLElement[] = [el]
	let holder: HTMLElement = el

	for (const { line, props } of decorations) {
		const wrapper = document.createElement("span")

		wrapper.style.setProperty("text-decoration-line", line, "important")
		for (const [prop, value] of props) if (value) wrapper.style.setProperty(prop, value)

		holder.append(wrapper)
		holders.push(wrapper)
		holder = wrapper
	}

	if (shadow !== "none") {
		for (const target of holders)
			target.style.setProperty("text-shadow", shadow, "important")
	}

	const ghost = document.createTextNode(text)
	holder.append(ghost)
	return { el, ghost }
}

function anchorOf(
	first: Word,
	parent: HTMLElement,
	el: HTMLSpanElement,
	ghost: Text
): Anchor {
	return {
		parent,
		el,
		ghost,
		head: first.head,
		x: first.x,
		y: first.y,
		dx: 0,
		dy: 0,
		linear: IDENTITY,
	}
}

function createFragment(
	words: Word[],
	parent: HTMLElement,
	style: TextStyle
): Fragment | undefined {
	const first = words[0]
	const last = words.at(-1)
	if (!first || !last) return undefined

	const text = (first.source.nodeValue ?? "")
		.slice(first.start, last.end)
		.replace(COLLAPSIBLE_SPACES, " ")

	let lo = Infinity
	let hi = -Infinity
	for (const word of words) {
		lo = Math.min(lo, word.x)
		hi = Math.max(hi, word.x + word.w)
	}

	const lineEl = createSpan(LINE_CLASS, text)
	lineEl.style.padding = `${style.fontSize * BAND_PAD_EM}px`

	if (style.rtl) {
		lineEl.style.opacity = "0"
		lineEl.style.setProperty("-webkit-text-fill-color", "currentcolor")
	}

	const fragment: Fragment = {
		words,
		rawLength: Math.max(hi - lo, 1),
		scale: 1,
		length: 1,
		band: 1,
		rtl: style.rtl,
		base: style.color,
		fontSize: style.fontSize,
		line: anchorOf(first, parent, lineEl, lineEl.firstChild as Text),
	}

	if (style.decorations.length || style.shadow !== "none") {
		const made = createDecoration(text, style.decorations, style.shadow)

		if (style.rtl) made.el.style.opacity = "0"
		else made.el.style.clipPath = wipeClip("100%", "0")

		fragment.deco = anchorOf(first, parent, made.el, made.ghost)
	}

	return fragment
}

function buildFragments(
	words: Word[],
	parent: HTMLElement,
	style: TextStyle
): Fragment[] {
	const fragments: Fragment[] = []
	let group: Word[] = []

	const flush = () => {
		const fragment = createFragment(group, parent, style)
		if (fragment) fragments.push(fragment)
		group = []
	}

	for (const word of words) {
		const previous = group.at(-1)
		if (previous && !sameLinePieces(previous, word)) flush()
		group.push(word)
	}
	flush()

	return fragments
}

export function measureFragments(block: TextBlock, root: HTMLElement): Fragment[] {
	const fragments: Fragment[] = []
	const range = document.createRange()
	const cache = createStyleCache()
	const walker = createTextWalker(block.root, root, block.exclude)

	for (let node = walker.nextNode(); node; node = walker.nextNode()) {
		const source = node as Text
		const parent = source.parentElement
		if (!parent) continue

		const words = measureTextNode(range, source)
		if (!words.length) continue

		fragments.push(...buildFragments(words, parent, readTextStyle(parent, root, cache)))
	}

	return fragments
}

export function mountLayers(anchors: Anchor[]): Layer[] {
	const layers = new Map<HTMLElement, Layer>()

	for (const anchor of anchors) {
		let layer = layers.get(anchor.parent)

		if (!layer) {
			const el = createSpan(LAYER_CLASS)
			const probes = [
				createProbe(0, 0),
				createProbe(PROBE_SPAN, 0),
				createProbe(0, PROBE_SPAN),
			] as const

			el.setAttribute("aria-hidden", "true")
			el.append(...probes)

			layer = { parent: anchor.parent, el, probes }
			layers.set(anchor.parent, layer)
		}

		layer.el.append(anchor.el)
	}

	for (const layer of layers.values()) layer.parent.append(layer.el)
	return Array.from(layers.values())
}

export function purgeLayers(el: HTMLElement) {
	for (const layer of el.querySelectorAll(`.${LAYER_CLASS}`)) layer.remove()
}

function readLinear([origin, right, down]: Layer["probes"]): Linear {
	const p0 = origin.getBoundingClientRect()
	const p1 = right.getBoundingClientRect()
	const p2 = down.getBoundingClientRect()

	const linear: Linear = {
		a: (p1.left - p0.left) / PROBE_SPAN,
		b: (p1.top - p0.top) / PROBE_SPAN,
		c: (p2.left - p0.left) / PROBE_SPAN,
		d: (p2.top - p0.top) / PROBE_SPAN,
	}

	const flat = Math.abs(linear.a * linear.d - linear.b * linear.c) < LINEAR_EPSILON
	const identity =
		Math.abs(linear.a - 1) < LINEAR_EPSILON &&
		Math.abs(linear.b) < LINEAR_EPSILON &&
		Math.abs(linear.c) < LINEAR_EPSILON &&
		Math.abs(linear.d - 1) < LINEAR_EPSILON

	return flat || identity ? IDENTITY : linear
}

function toLayout(
	{ a, b, c, d }: Linear,
	x: number,
	y: number
): readonly [number, number] {
	const det = a * d - b * c
	return [(d * x - c * y) / det, (a * y - b * x) / det]
}

function snapToLayoutUnit(value: number) {
	return Math.round(value * LAYOUT_UNIT) / LAYOUT_UNIT
}

export function measureOffsets(anchors: Anchor[], layers: Layer[]) {
	const range = document.createRange()
	const linears = new Map<HTMLElement, Linear>(
		layers.map((layer) => [layer.parent, readLinear(layer.probes)] as const)
	)

	for (const anchor of anchors) {
		const linear = linears.get(anchor.parent) ?? IDENTITY
		const box = boxOf(range, anchor.ghost, 0, anchor.head)
		const [dx, dy] = toLayout(linear, anchor.x - box.left, anchor.y - box.top)

		anchor.linear = linear
		anchor.dx = snapToLayoutUnit(dx)
		anchor.dy = snapToLayoutUnit(dy)
	}
}

export function applyOffsets(anchors: Anchor[]) {
	for (const anchor of anchors) {
		anchor.el.style.left = `${anchor.dx}px`
		anchor.el.style.top = `${anchor.dy}px`
	}
}

export function dropProbes(layers: Layer[]) {
	for (const layer of layers) for (const probe of layer.probes) probe.remove()
}

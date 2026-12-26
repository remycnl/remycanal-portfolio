import { DEFAULT_SPEED } from "./config"
import { sameLinePieces } from "./text"
import type { Fragment, Track, Word } from "./types"

const MAX_TOTAL = 1.8
const MIN_SWEEP = 0.8
const MIN_LINE_SWEEP = 0.35
const WORD_GAP = 0.35
const PUNCT_GAP = 4
const PUNCT_END = /[.,;:!?…]$/
const TAIL_SLOWDOWN = 0.35
const TAIL_MIN = 0.4
const TAIL_MAX = 0.9

const BAND_EM = 9
const BAND_MAX_SHARE = 0.65
const BAND_APPEAR_SHARE = 0.25
const ACCENT_HOLD = 0.18
const ACCENT_LINGER = 0.7
const RAMP_STEPS = 12

export const BAND_PAD_EM = 0.35

function smoothstep(t: number) {
	return t * t * (3 - 2 * t)
}

function accentShare(t: number) {
	const progress = Math.min(1, t / (1 - ACCENT_HOLD))
	return smoothstep(progress) ** ACCENT_LINGER
}

function buildRamp(share: (t: number) => number) {
	return Array.from({ length: RAMP_STEPS }, (_, i) => {
		const t = (i + 1) / RAMP_STEPS
		return { t, share: (share(t) * 100).toFixed(2) }
	})
}

const RELAX_RAMP = buildRamp(accentShare)
const APPEAR_RAMP = buildRamp((t) => 1 - smoothstep(t))

export function wipeClip(hidden: string, left = "-1em") {
	return `inset(-1em ${hidden} -1em ${left})`
}

function buildGradient(
	accent: string,
	base: string,
	pad: number,
	length: number,
	band: number
) {
	const bandStart = pad + length
	const appearLength = band * BAND_APPEAR_SHARE
	const relaxLength = band - appearLength
	const appearStart = bandStart + relaxLength
	const total = bandStart + band + length + pad

	const stops = [`${base} 0px`, `${base} ${bandStart.toFixed(2)}px`]

	for (const { t, share } of RELAX_RAMP) {
		const at = (bandStart + t * relaxLength).toFixed(2)
		stops.push(`color-mix(in srgb, ${accent} ${share}%, ${base}) ${at}px`)
	}

	for (const { t, share } of APPEAR_RAMP) {
		const at = (appearStart + t * appearLength).toFixed(2)
		stops.push(`color-mix(in srgb, ${accent} ${share}%, transparent) ${at}px`)
	}

	stops.push(`transparent ${total.toFixed(2)}px`)

	return { image: `linear-gradient(90deg, ${stops.join(", ")})`, size: total }
}

export function groupLines(fragments: Fragment[]): Fragment[][] {
	const lines: Fragment[][] = []
	let anchor: Word | undefined

	for (const fragment of fragments) {
		const first = fragment.words[0]
		if (!first) continue

		const current = lines.at(-1)

		if (current && anchor && sameLinePieces(anchor, first)) {
			current.push(fragment)
		} else {
			lines.push([fragment])
			anchor = first
		}
	}

	return lines
}

export function lineExtent(line: Fragment[]) {
	let lo = Infinity
	let hi = -Infinity

	for (const { words } of line) {
		for (const word of words) {
			lo = Math.min(lo, word.x)
			hi = Math.max(hi, word.x + word.w)
		}
	}

	return Math.max(hi - lo, 1)
}

export function finalizeFragment(
	fragment: Fragment,
	accent: string,
	lineRawLength: number
) {
	fragment.scale = Math.hypot(fragment.line.linear.a, fragment.line.linear.b)
	fragment.length = Math.max(fragment.rawLength / fragment.scale, 1)
	fragment.band = Math.max(
		1,
		Math.min(
			fragment.fontSize * BAND_EM,
			(lineRawLength / fragment.scale) * BAND_MAX_SHARE
		)
	)

	if (fragment.rtl) return

	const gradient = buildGradient(
		accent,
		fragment.base,
		fragment.fontSize * BAND_PAD_EM,
		fragment.length,
		fragment.band
	)
	const { style } = fragment.line.el

	style.backgroundImage = gradient.image
	style.backgroundSize = `${gradient.size.toFixed(2)}px 100%`
	style.backgroundPositionX = `${(-(fragment.length + fragment.band)).toFixed(2)}px`
}

interface ScheduleOptions {
	speed: number
	jitter: number
}

export function scheduleWords(words: Word[], { speed, jitter }: ScheduleOptions) {
	if (!words.length) return

	let chars = 0
	let pauses = 0
	for (const word of words) {
		chars += word.text.length
		if (PUNCT_END.test(word.text)) pauses++
	}

	const units = chars + words.length * WORD_GAP + pauses * PUNCT_GAP
	const step = Math.min(1 / speed, MAX_TOTAL / units)

	const meanWeight = 1 + TAIL_SLOWDOWN / 3

	let time = 0
	let noise = 0
	let done = 0

	for (const word of words) {
		const progress = chars > 0 ? done / chars : 0
		const weight = (1 + TAIL_SLOWDOWN * progress ** 2) / meanWeight

		noise = noise * 0.65 + (Math.random() * 2 - 1) * 0.35
		const pace = Math.max(0.25, 1 + noise * jitter * 2)

		word.t0 = time
		word.t1 = time + word.text.length * step * weight * pace

		time = word.t1 + step * WORD_GAP
		if (PUNCT_END.test(word.text)) time += step * PUNCT_GAP

		done += word.text.length
	}

	const end = words.at(-1)?.t1 ?? 0
	if (end <= 0) return

	const floor = Math.min(MIN_SWEEP * (DEFAULT_SPEED / speed), MAX_TOTAL)
	const scale = Math.min(MAX_TOTAL, Math.max(floor, end)) / end

	for (const word of words) {
		word.t0 *= scale
		word.t1 *= scale
	}
}

export function enforceMinSweeps(lines: Fragment[][]) {
	let shift = 0

	for (const line of lines) {
		const words = line.flatMap((fragment) => fragment.words)
		const first = words[0]
		const last = words.at(-1)
		if (!first || !last) continue

		const origin = first.t0
		const span = last.t1 - origin
		const factor = span > 0 && span < MIN_LINE_SWEEP ? MIN_LINE_SWEEP / span : 1

		for (const word of words) {
			word.t0 = origin + (word.t0 - origin) * factor + shift
			word.t1 = origin + (word.t1 - origin) * factor + shift
		}

		shift += span * (factor - 1)
	}
}

export function buildTracks(
	fragment: Fragment,
	delay: number,
	closing: boolean
): Track[] {
	const { words, length, band, scale, rtl, line, deco } = fragment
	const first = words[0]
	const last = words.at(-1)
	if (!first || !last) return []

	const span = last.t1 - first.t0
	const velocity = span > 0.001 ? length / span : Number.POSITIVE_INFINITY
	const glide = band / velocity
	const tail = closing
		? Math.min(TAIL_MAX, Math.max(TAIL_MIN, glide))
		: Math.min(TAIL_MAX, glide)
	const duration = Math.max(last.t1 + tail, 0.001)
	const at = (t: number) => Math.min(1, Math.max(0, t / duration))

	if (rtl) {
		const fade: Keyframe[] = [
			{ offset: 0, opacity: 0 },
			{ offset: at(first.t0), opacity: 0 },
			{ offset: at(last.t1), opacity: 1 },
			{ offset: 1, opacity: 1 },
		]
		const tracks: Track[] = [{ el: line.el, keyframes: fade, duration, delay }]

		if (deco) tracks.push({ el: deco.el, keyframes: fade, duration, delay })
		return tracks
	}

	const points: Array<readonly [number, number]> = [
		[0, 0],
		[first.t0, 0],
	]
	let reach = 0

	for (const word of words) {
		const start = Math.max(reach, (word.x - first.x) / scale)
		reach = Math.max(start, start + word.w / scale)

		points.push([word.t0, start], [word.t1, reach])
	}
	points.push([duration, length + band])

	const lineFrames: Keyframe[] = points.map(([t, front]) => ({
		offset: at(t),
		backgroundPositionX: `${(front - length - band).toFixed(2)}px`,
	}))

	const tracks: Track[] = [{ el: line.el, keyframes: lineFrames, duration, delay }]

	if (deco) {
		const lead = band * BAND_APPEAR_SHARE

		const decoFrames: Keyframe[] = points.map(([t, front], i) => {
			const share = Math.min(1, Math.max(0, (front - lead) / length))
			const open = i === points.length - 1
			const hidden = open ? "-1em" : `${((1 - share) * 100).toFixed(3)}%`
			const left = open || share > 0 ? "-1em" : "0"

			return { offset: at(t), clipPath: wipeClip(hidden, left) }
		})

		tracks.push({ el: deco.el, keyframes: decoFrames, duration, delay })
	}

	return tracks
}

export function prepareTrack({ el, keyframes, duration, delay }: Track): Animation {
	const animation = el.animate(keyframes, {
		duration: duration * 1000,
		delay: delay * 1000,
		easing: "linear",
		fill: "both",
	})

	animation.pause()
	return animation
}

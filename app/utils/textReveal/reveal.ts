import { type PopHandle } from "@/utils/pop"
import { readThemeColor } from "@/utils/theme/readThemeColor"
import { FINISH_MARGIN_MS } from "./config"
import { rushFollowers, startFollowers } from "./followers"
import {
	applyOffsets,
	dropProbes,
	measureFragments,
	measureOffsets,
	mountLayers,
} from "./fragments"
import { getTextBlocks, wholeBlock } from "./text"
import {
	buildTracks,
	enforceMinSweeps,
	finalizeFragment,
	groupLines,
	lineExtent,
	prepareTrack,
	scheduleWords,
} from "./wave"
import { watchChanges } from "./watch"
import type {
	Phase,
	Playback,
	PlaybackConfig,
	RevealTiming,
	Split,
	SplitPlan,
	SplitSettings,
	SplitState,
} from "./types"

const NO_DELAY: RevealTiming = { start: 0, sweepEnd: 0 }

function isFarAbove(el: HTMLElement) {
	return el.getBoundingClientRect().bottom < -window.innerHeight
}

let revealSupported: boolean | undefined

export function canReveal() {
	revealSupported ??=
		typeof CSS !== "undefined" &&
		typeof CSS.supports === "function" &&
		typeof Element !== "undefined" &&
		typeof Element.prototype.animate === "function" &&
		CSS.supports("color", "color-mix(in srgb, red 50%, transparent)") &&
		(CSS.supports("background-clip", "text") ||
			CSS.supports("-webkit-background-clip", "text"))

	return revealSupported
}

export function setPhase(el: HTMLElement, phase: Phase) {
	el.dataset.textReveal = phase
}

export function showImmediately(el: HTMLElement) {
	setPhase(el, "done")
	el.style.opacity = "1"
}

function resolveAccent(theme = "lime"): string {
	const value = theme.trim()
	const token = /^[a-z][\w-]*$/i.test(value) ? `--color-${value}` : value
	return readThemeColor(token, "currentColor")
}

export function createSplit(el: HTMLElement, settings: SplitSettings): Split {
	const { singlePhrase, childStagger, baseDelay, speed, jitter, theme } = settings
	const blocks = singlePhrase ? [wholeBlock(el)] : getTextBlocks(el)

	const plans: SplitPlan[] = blocks.map((block, i) => ({
		block,
		offset: baseDelay + i * childStagger,
		fragments: [],
		anchors: [],
		layers: [],
		tracks: [],
		animations: [],
	}))

	const state: SplitState = { maxEnd: 0, sweepEnd: baseDelay }
	let accent = ""

	return {
		state,
		weight: Math.max(1, (el.textContent ?? "").length),

		job: {
			read() {
				accent = resolveAccent(theme)

				for (const plan of plans) {
					plan.fragments = measureFragments(plan.block, el)

					plan.anchors = [
						...plan.fragments.flatMap((fragment) =>
							fragment.deco ? [fragment.deco] : []
						),
						...plan.fragments.map((fragment) => fragment.line),
					]
				}
			},

			write() {
				for (const plan of plans) plan.layers = mountLayers(plan.anchors)
			},

			measure() {
				for (const plan of plans) measureOffsets(plan.anchors, plan.layers)
			},

			apply() {
				for (const plan of plans) {
					applyOffsets(plan.anchors)
					dropProbes(plan.layers)

					const lines = groupLines(plan.fragments)

					for (const line of lines) {
						const extent = lineExtent(line)
						for (const fragment of line) finalizeFragment(fragment, accent, extent)
					}

					const words = plan.fragments.flatMap((fragment) => fragment.words)

					scheduleWords(words, { speed, jitter })
					enforceMinSweeps(lines)

					for (const word of words) {
						state.sweepEnd = Math.max(state.sweepEnd, plan.offset + word.t1)
					}

					const lastIndex = plan.fragments.length - 1

					plan.tracks = plan.fragments.flatMap((fragment, i) =>
						buildTracks(fragment, plan.offset, i === lastIndex)
					)

					for (const track of plan.tracks) {
						state.maxEnd = Math.max(state.maxEnd, track.delay + track.duration)
					}

					plan.animations = plan.tracks.map(prepareTrack)
				}
			},
		},

		animations: () => plans.flatMap((plan) => plan.animations),

		dispose() {
			for (const plan of plans) {
				for (const animation of plan.animations) animation.cancel()
				for (const layer of plan.layers) layer.el.remove()
			}
		},
	}
}

export function createPlayback({
	el,
	split,
	animations,
	followers,
	baseDelay,
	signal,
}: PlaybackConfig): Playback {
	const life = new AbortController()
	signal.addEventListener("abort", () => life.abort(), { once: true })

	let followerHandles: PopHandle[] | undefined

	const runFollowers = (timing: RevealTiming) =>
		(followerHandles ??= startFollowers(el, followers, timing))

	const finish = () => {
		if (el.dataset.textReveal === "done") return

		life.abort()
		split.dispose()
		setPhase(el, "done")
		rushFollowers(runFollowers(NO_DELAY))
	}

	const play = () => {
		if (life.signal.aborted || el.dataset.textReveal !== "idle") return

		if (isFarAbove(el)) {
			finish()
			return
		}

		setPhase(el, "playing")

		try {
			runFollowers({ start: baseDelay, sweepEnd: split.state.sweepEnd })
			for (const animation of animations) animation.play()
		} catch (error) {
			console.error("[text-reveal]", error)
			finish()
			return
		}

		void Promise.allSettled(animations.map((animation) => animation.finished)).then(() =>
			finish()
		)

		const timer = window.setTimeout(finish, split.state.maxEnd * 1000 + FINISH_MARGIN_MS)
		life.signal.addEventListener("abort", () => window.clearTimeout(timer), {
			once: true,
		})
	}

	return {
		life: life.signal,

		skip() {
			split.dispose()
			showImmediately(el)
			runFollowers({ start: baseDelay, sweepEnd: baseDelay })
		},

		arm() {
			setPhase(el, "idle")
			el.style.opacity = "1"

			watchChanges(el, finish, life.signal)
		},

		play,
	}
}

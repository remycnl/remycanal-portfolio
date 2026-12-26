import type { Directive, DirectiveBinding } from "vue"
import { POP_CSS, type PopTarget } from "@/utils/pop"
import { createRevealTrigger } from "@/utils/revealTrigger"
import {
	DEFAULT_CHILD_STAGGER,
	DEFAULT_JITTER,
	DEFAULT_SPEED,
	IMMEDIATE_STAGGER,
	REVEAL_CSS,
	START_DELAY,
} from "@/utils/textReveal/config"
import { claimFollowers, settleFollowers } from "@/utils/textReveal/followers"
import { purgeLayers } from "@/utils/textReveal/fragments"
import {
	canReveal,
	createPlayback,
	createSplit,
	setPhase,
	showImmediately,
} from "@/utils/textReveal/reveal"
import {
	claimImmediateSlot,
	runSplit,
	waitNearViewport,
} from "@/utils/textReveal/scheduler"
import type { TextRevealOptions } from "@/utils/textReveal/types"

type TextRevealDirective = Directive<HTMLElement, TextRevealOptions | undefined>
type TextRevealBinding = DirectiveBinding<TextRevealOptions | undefined>

declare module "vue" {
	interface GlobalDirectives {
		vTextReveal: TextRevealDirective
	}
}

function hide(el: HTMLElement, binding: TextRevealBinding) {
	if (binding.value?.disabled) return

	el.style.opacity = "0"
	if (el.dataset.textReveal !== "done") setPhase(el, "pending")
}

export default defineNuxtPlugin({
	name: "text-reveal",
	setup(nuxtApp) {
		const fontsReady = useFontsReady()
		const controllers = new WeakMap<HTMLElement, AbortController>()
		const followersOf = new WeakMap<HTMLElement, PopTarget[]>()

		useHead({
			style: [
				{ key: "pop", textContent: POP_CSS },
				{ key: "text-reveal", textContent: REVEAL_CSS },
			],
		})

		async function initReveal(
			el: HTMLElement,
			options: TextRevealOptions,
			followers: PopTarget[],
			signal: AbortSignal
		) {
			const {
				speed = DEFAULT_SPEED,
				jitter = DEFAULT_JITTER,
				start,
				theme,
				childStagger = DEFAULT_CHILD_STAGGER,
				singlePhrase = false,
				immediate = false,
				immediateStagger = IMMEDIATE_STAGGER,
				delay = 0,
				lazy = true,
				sequence,
			} = options

			await waitForAppReady()
			await waitForPageTransition()
			if (signal.aborted) return

			await waitForFontsReady(fontsReady)
			if (signal.aborted) return

			if (lazy && !immediate && !sequence) {
				await waitNearViewport(el, signal)
				if (signal.aborted) return
			}

			const sequenced = sequence?.(el)
			const isImmediate = immediate && !sequenced

			const slot = isImmediate ? await claimImmediateSlot(el) : 0
			if (signal.aborted) return

			const baseDelay = START_DELAY + delay + slot * immediateStagger
			const split = createSplit(el, {
				singlePhrase,
				childStagger,
				baseDelay,
				speed,
				jitter,
				theme,
			})

			const ok = await runSplit(split.job, signal, {
				weight: split.weight,
				urgent: immediate || Boolean(sequence),
			})
			if (signal.aborted) return

			const animations = split.animations()
			const playback = createPlayback({
				el,
				split,
				animations,
				followers,
				baseDelay,
				signal,
			})

			if (!ok || !animations.length) {
				playback.skip()
				return
			}

			playback.arm()

			if (sequenced) {
				void sequenced.opened.then(playback.play, playback.play)
				return
			}

			if (isImmediate) {
				playback.play()
				return
			}

			const { ScrollTrigger } = useGsap()
			const killTrigger = createRevealTrigger(ScrollTrigger, el, playback.play, start)
			if (killTrigger)
				playback.life.addEventListener("abort", killTrigger, { once: true })
		}

		const textReveal: TextRevealDirective = {
			getSSRProps(binding) {
				return binding.value?.disabled
					? {}
					: { style: { opacity: 0 }, "data-text-reveal": "pending" }
			},

			created: hide,
			beforeMount: hide,

			mounted(el, binding) {
				if (binding.value?.disabled || controllers.has(el)) return

				const followers = claimFollowers(el)
				followersOf.set(el, followers)

				if (
					!canReveal() ||
					window.matchMedia("(prefers-reduced-motion: reduce)").matches
				) {
					showImmediately(el)
					settleFollowers(followers)
					return
				}

				const controller = new AbortController()
				controllers.set(el, controller)

				initReveal(el, binding.value ?? {}, followers, controller.signal).catch(
					(error) => {
						console.error("[text-reveal]", error)
						if (controller.signal.aborted) return

						purgeLayers(el)
						showImmediately(el)
						settleFollowers(followers)
					}
				)
			},

			unmounted(el) {
				controllers.get(el)?.abort()
				controllers.delete(el)

				settleFollowers(followersOf.get(el) ?? [])
				followersOf.delete(el)
			},
		}

		nuxtApp.vueApp.directive("text-reveal", textReveal)
	},
})

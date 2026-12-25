import type { MaybeRefOrGetter } from "vue"
import {
	FOLLOW_ATTR,
	POP_CSS,
	getPopState,
	registerPop,
	runPop,
	setPopState,
	type PopEnter,
} from "@/utils/pop"
import { createRevealTrigger } from "@/utils/revealTrigger"

interface PopInOptions {
	/** Apparition définie par le composant. Elle sert aussi quand l'élément suit un texte via `data-reveal-follow`. */
	enter: PopEnter
	/** Joue l'apparition seul, au scroll ou immédiatement. Ignoré si l'élément porte `data-reveal-follow`. */
	enabled: MaybeRefOrGetter<boolean>
	/** Joue dès que l'application est prête au lieu d'attendre le déclencheur de scroll. */
	immediate?: MaybeRefOrGetter<boolean>
	/** Délai (s) avant le début de l'apparition. */
	delay?: MaybeRefOrGetter<number>
	/** Point de déclenchement ScrollTrigger. Si omis, identique à celui de `v-text-reveal`. */
	start?: MaybeRefOrGetter<string | undefined>
}

export function usePopIn(options: PopInOptions) {
	useHead({ style: [{ key: "pop", textContent: POP_CSS }] })

	const instance = getCurrentInstance()
	const { ScrollTrigger } = useGsap()
	const lifetime = new AbortController()

	let target: HTMLElement | null = null
	let unregister: (() => void) | undefined
	let killTrigger: (() => void) | undefined

	function play(delay = toValue(options.delay) ?? 0) {
		if (!target || lifetime.signal.aborted) return

		const state = getPopState(target)
		if (state === "shown" || state === "done") return

		runPop(target, delay)
	}

	async function arm(el: HTMLElement) {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			setPopState(el, "done")
			return
		}

		await waitForAppReady()
		await waitForPageTransition()
		if (lifetime.signal.aborted) return

		if (toValue(options.immediate)) {
			play()
			return
		}

		const kill = createRevealTrigger(
			ScrollTrigger,
			el,
			() => play(),
			toValue(options.start)
		)
		if (typeof kill === "function") killTrigger = kill
	}

	onMounted(() => {
		const el = instance?.vnode.el
		if (!(el instanceof HTMLElement)) return

		target = el
		unregister = registerPop(el, options.enter)

		if (!toValue(options.enabled) || el.hasAttribute(FOLLOW_ATTR)) return

		void arm(el)
	})

	onBeforeUnmount(() => {
		lifetime.abort()
		killTrigger?.()
		unregister?.()
		target = null
	})

	return { play }
}

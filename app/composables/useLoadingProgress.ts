interface LoadingProgressController {
	/** Anime `--p` et `--percent` sur `rootEl`, retourne le nettoyage */
	bind: (rootEl: HTMLElement, onProgress?: (value: number) => void) => () => void
}

/** Entre deux signaux, avance vers CEILING avec la même courbe que le démarrage CSS (s) */
const CREEP_TAU = 2.5
/** Jamais dépassé tant que tout n'est pas prêt */
const CEILING = 0.97
/** Vitesse de rattrapage quand un signal arrive */
const CATCH_UP_RATE = 6
/** Durée de la fin, une fois tout prêt (s) */
const FINISH_DURATION = 0.35
/** Au-delà de ce temps depuis le début de la navigation, on n'attend plus */
const MAX_LOAD_MS = 2000
/** Attente minimale accordée même si l'hydratation arrive tard */
const MIN_WAIT_MS = 300

export function useLoadingProgress(): LoadingProgressController {
	const { $gsap } = useNuxtApp()
	const { isComplete } = useLoadingState()

	/** `weight` : part estimée de chaque signal dans le chargement (total : 1) */
	const signals = [
		{ name: "page", ready: usePageReadiness(), weight: 0.4 },
		{ name: "polices", ready: useFontsReady(), weight: 0.2 },
		{ name: "logo", ready: useLogoScenePreload(), weight: 0.4 },
	]

	const bind = (rootEl: HTMLElement, onProgress?: (value: number) => void) => {
		const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
		// Reprend là où le démarrage CSS en est : le temps déjà écoulé compte
		const start = Number(getComputedStyle(rootEl).getPropertyValue("--p")) || 0
		const logged = new Set<string>()
		let value = start
		let finishFrom: number | undefined
		let finishTime = 0
		let isExpired = false

		const render = () => {
			rootEl.style.setProperty("--p", value.toFixed(4))
			rootEl.style.setProperty("--percent", String(Math.floor(value * 100)))
			onProgress?.(value)
		}

		const timeout = setTimeout(() => {
			isExpired = true
			const waiting = signals.filter((s) => !s.ready.value).map((s) => s.name)
			if (waiting.length) console.warn("[loader] délai de sécurité atteint, en attente :", waiting.join(", "))
		}, Math.max(MIN_WAIT_MS, MAX_LOAD_MS - performance.now()))

		const stop = () => {
			$gsap.ticker.remove(tick)
			clearTimeout(timeout)
		}

		const tick = (_time: number, deltaMs: number) => {
			// Borné : pas de saut après un blocage du navigateur
			const delta = Math.min(deltaMs, 100) / 1000
			let loaded = 0
			let pending = 0

			for (const { name, ready, weight } of signals) {
				if (!ready.value) {
					pending++
					continue
				}
				loaded += weight
				// En dev : montre ce qui prend réellement du temps
				if (import.meta.dev && !logged.has(name)) {
					logged.add(name)
					console.debug(`[loader] ${name} prêt à ${Math.round(performance.now())} ms`)
				}
			}

			if (pending === 0 || isExpired) {
				finishFrom ??= value
				finishTime = Math.min(FINISH_DURATION, finishTime + delta)
				const t = finishTime / FINISH_DURATION
				// Départ et arrivée en douceur
				const eased = t * t * (3 - 2 * t)
				value = isReduced || t === 1 ? 1 : finishFrom + (1 - finishFrom) * eased
			} else {
				const milestone = start + (CEILING - start) * loaded
				value += Math.max(0, milestone - value) * expSmoothingFactor(CATCH_UP_RATE, delta)
				value += Math.max(0, CEILING - value) * expSmoothingFactor(1 / CREEP_TAU, delta)
			}

			render()
			if (value < 1) return

			stop()
			isComplete.value = true
		}

		render()
		rootEl.style.animation = "none" // le JS prend le relais du démarrage CSS
		$gsap.ticker.add(tick)

		return stop
	}

	return { bind }
}
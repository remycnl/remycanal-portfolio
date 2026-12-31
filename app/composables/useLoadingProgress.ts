interface LoadingProgressController {
	/** Anime `--p` et `--percent` sur `rootEl`, retourne le nettoyage */
	bind: (rootEl: HTMLElement, onProgress?: (value: number) => void) => () => void
}

/** Courbe du démarrage CSS : p(t) = BOOT_LIMIT × (1 − e^(−t / TAU)) */
const BOOT_LIMIT = 0.917
const TAU = 2.5
/** Jamais dépassé tant que tout n'est pas prêt */
const CEILING = 0.97
/** Garde-fou : vitesse maximale (part du total par seconde), pour que tout ait le temps de se voir */
const MAX_SPEED = 0.6
/** Vitesse minimale à l'arrivée, pour ne pas traîner sur les derniers pourcents */
const MIN_END_SPEED = 0.15
/** Pause à 100 %, le temps de voir l'escalier complet */
const HOLD_MS = 450
/** Attente maximale des signaux, comptée depuis la prise en main par le JS */
const MAX_WAIT_MS = 2500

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
		// Reprend à la position et à la vitesse du démarrage CSS
		const start = Number(getComputedStyle(rootEl).getPropertyValue("--p")) || 0
		const logged = new Set<string>()
		let value = start
		let speed = Math.max(0, BOOT_LIMIT - start) / TAU
		let isExpired = false
		let holdTimer: ReturnType<typeof setTimeout> | undefined

		const render = () => {
			rootEl.style.setProperty("--p", value.toFixed(4))
			rootEl.style.setProperty("--percent", String(Math.floor(value * 100)))
			onProgress?.(value)
		}

		const timeout = setTimeout(() => {
			isExpired = true
			const waiting = signals.filter((s) => !s.ready.value).map((s) => s.name)
			if (waiting.length) console.warn("[loader] délai de sécurité atteint, en attente :", waiting.join(", "))
		}, MAX_WAIT_MS)

		const stop = () => {
			$gsap.ticker.remove(tick)
			clearTimeout(timeout)
			clearTimeout(holdTimer)
		}

		const tick = (_time: number, deltaMs: number) => {
			// Borné : une image en retard ne fait jamais sauter l'animation
			const delta = Math.min(deltaMs, 50) / 1000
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

			const isDone = pending === 0 || isExpired
			const milestone = start + (CEILING - start) * loaded
			const wanted = isDone
				? Math.max(MIN_END_SPEED, (1 - value) * 4)
				: Math.max(0, CEILING - value) / TAU + Math.max(0, milestone - value) * 2

			// La vitesse elle-même est lissée : ni à-coup ni changement brutal
			speed += (Math.min(MAX_SPEED, wanted) - speed) * expSmoothingFactor(6, delta)
			value = Math.min(isDone ? 1 : CEILING, value + speed * delta)
			if (isDone && isReduced) value = 1

			render()
			if (value < 1) return

			$gsap.ticker.remove(tick)
			clearTimeout(timeout)
			holdTimer = setTimeout(() => (isComplete.value = true), isReduced ? 0 : HOLD_MS)
		}

		render()
		rootEl.style.animation = "none" // le JS prend le relais du démarrage CSS
		$gsap.ticker.add(tick)

		return stop
	}

	return { bind }
}
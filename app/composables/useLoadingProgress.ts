interface LoadingProgressController {
	bind: (rootEl: HTMLElement, onProgress?: (value: number) => void) => () => void
}

/** Courbe du démarrage CSS : p(t) = BOOT_LIMIT × (1 − e^(−t / TAU)) */
const BOOT_LIMIT = 0.917
const TAU = 2.5
/** Jamais dépassé tant que tout n'est pas prêt */
const CEILING = 0.97
/**
 * Garde-fou : vitesse maximale (part du total par seconde) et pause à 100 %.
 * Un grand écran se lit d'un coup d'œil, il peut aller plus vite qu'un téléphone.
 */
const PACE = {
	desktop: { maxSpeed: 0.85, holdMs: 300 },
	mobile: { maxSpeed: 0.6, holdMs: 450 },
}
/** Vitesse minimale à l'arrivée, pour ne pas traîner sur les derniers pourcents */
const MIN_END_SPEED = 0.15
/** Attente maximale des signaux, comptée depuis la prise en main par le JS */
const MAX_WAIT_MS = 2500

export function useLoadingProgress(): LoadingProgressController {
	const { $gsap } = useNuxtApp()
	const { isComplete } = useLoadingState()

	const signals = [
		{ name: "page", ready: usePageReadiness(), weight: 0.4 },
		{ name: "polices", ready: useFontsReady(), weight: 0.2 },
		{ name: "logo", ready: useLogoScenePreload(), weight: 0.4 },
	]

	const bind = (rootEl: HTMLElement, onProgress?: (value: number) => void) => {
		const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
		const isDesktop = window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches
		const { maxSpeed, holdMs } = isDesktop ? PACE.desktop : PACE.mobile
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
			const delta = Math.min(deltaMs, 50) / 1000
			let loaded = 0
			let pending = 0

			for (const { name, ready, weight } of signals) {
				if (!ready.value) {
					pending++
					continue
				}
				loaded += weight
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

			speed += (Math.min(maxSpeed, wanted) - speed) * expSmoothingFactor(4.5, delta)
			value = Math.min(isDone ? 1 : CEILING, value + speed * delta)
			if (isDone && isReduced) value = 1

			render()
			if (value < 1) return

			$gsap.ticker.remove(tick)
			clearTimeout(timeout)
			holdTimer = setTimeout(() => (isComplete.value = true), isReduced ? 0 : holdMs)
		}

		render()
		rootEl.style.animation = "none"
		$gsap.ticker.add(tick)

		return stop
	}

	return { bind }
}
export const FOLLOW_ATTR = "data-reveal-follow"
export const POP_STATE_ATTR = "data-pop-state"

export type PopState = "pending" | "shown" | "done"

export type PopTarget = HTMLElement | SVGElement

export interface PopHandle {
	/** Résolue quand l'apparition est terminée. */
	settled: Promise<void>
	/** Démarre tout de suite une apparition qui attend encore son délai. Sans effet si elle a déjà démarré. */
	rush: () => void
}

/** Prépare l'apparition de l'élément et la planifie après `delay` secondes. L'état masqué doit être posé de façon synchrone. */
export type PopEnter = (delay: number) => PopHandle

const FADE_DURATION = 0.45
const SCALE_DURATION = 0.75
const FROM_SCALE = 0.7
const FADE_EASE = "cubic-bezier(.25,1,.5,1)"
const SCALE_EASE = "cubic-bezier(.34,1.56,.64,1)"

export const POP_CSS = `
@media (prefers-reduced-motion:no-preference){
	[${POP_STATE_ATTR}="pending"]{
		opacity:0;
		pointer-events:none;
	}
}
`

const enters = new WeakMap<Element, PopEnter>()

export function getPopState(el: PopTarget): PopState | null {
	return el.getAttribute(POP_STATE_ATTR) as PopState | null
}

export function setPopState(el: PopTarget, state: PopState) {
	el.setAttribute(POP_STATE_ATTR, state)
}

export function registerPop(el: PopTarget, enter: PopEnter): () => void {
	enters.set(el, enter)

	return () => {
		if (enters.get(el) === enter) enters.delete(el)
	}
}

function defaultPop(el: PopTarget, delay: number): PopHandle {
	const delayMs = delay * 1000
	const previousTransition = el.style.transition

	el.style.transition = "none"

	const animations = [
		el.animate([{ offset: 0, opacity: 0 }], {
			duration: FADE_DURATION * 1000,
			delay: delayMs,
			easing: FADE_EASE,
			fill: "both",
		}),
		el.animate([{ offset: 0, scale: FROM_SCALE }], {
			duration: SCALE_DURATION * 1000,
			delay: delayMs,
			easing: SCALE_EASE,
			fill: "both",
		}),
	]

	const settled = Promise.allSettled(animations.map((animation) => animation.finished)).then(
		() => {
			for (const animation of animations) animation.cancel()
			el.style.transition = previousTransition
		}
	)

	const rush = () => {
		for (const animation of animations) {
			if (animation.playState !== "running") continue
			if (Number(animation.currentTime ?? 0) < delayMs) animation.currentTime = delayMs
		}
	}

	return { settled, rush }
}

export function runPop(el: PopTarget, delay: number): PopHandle {
	const enter = enters.get(el) ?? ((next: number) => defaultPop(el, next))
	const handle = enter(delay)

	setPopState(el, "shown")
	void handle.settled.then(() => setPopState(el, "done"))

	return handle
}
const CARD_SELECTOR = ".card-link, [data-card]"
const PRESSED_ATTRIBUTE = "data-pressed"
const PRESS_DELAY = 70
const MIN_HOLD = 180

type Timer = ReturnType<typeof setTimeout>

let pressedCard: HTMLElement | null = null
let activePointerId = -1
let pressedAt = 0
let delayTimer: Timer | undefined
let holdTimer: Timer | undefined

function release() {
	clearTimeout(delayTimer)
	clearTimeout(holdTimer)
	delayTimer = undefined
	holdTimer = undefined
	pressedCard?.removeAttribute(PRESSED_ATTRIBUTE)
	pressedCard = null
	activePointerId = -1
}

function press() {
	delayTimer = undefined
	pressedAt = performance.now()
	pressedCard?.setAttribute(PRESSED_ATTRIBUTE, "")
}

function onPointerDown(event: PointerEvent) {
	if (event.pointerType === "mouse" || !event.isPrimary || event.button !== 0) return

	release()

	if (!(event.target instanceof Element)) return

	const card = event.target.closest<HTMLElement>(CARD_SELECTOR)
	if (!card) return

	pressedCard = card
	activePointerId = event.pointerId
	delayTimer = setTimeout(press, PRESS_DELAY)
}

function onPointerUp(event: PointerEvent) {
	if (!pressedCard || event.pointerId !== activePointerId) return

	if (delayTimer !== undefined) {
		clearTimeout(delayTimer)
		press()
	}

	const remaining = MIN_HOLD - (performance.now() - pressedAt)

	if (remaining <= 0) {
		release()
		return
	}

	holdTimer = setTimeout(release, remaining)
}

function onPointerCancel(event: PointerEvent) {
	if (event.pointerId === activePointerId) release()
}

export default defineNuxtPlugin(() => {
	const options = { capture: true, passive: true } as const

	document.addEventListener("pointerdown", onPointerDown, options)
	document.addEventListener("pointerup", onPointerUp, options)
	document.addEventListener("pointercancel", onPointerCancel, options)
})

const CARD_SELECTOR = ".card-link, [data-card]"
const PRESSED_ATTRIBUTE = "data-pressed"
const PRESS_DELAY = 60
const MIN_HOLD = 160
const MOVE_TOLERANCE = 8
const LISTENER_OPTIONS = { capture: true, passive: true } as const

type Timer = ReturnType<typeof setTimeout>

interface Press {
	card: HTMLElement
	pointerId: number
	originX: number
	originY: number
	pressedAt: number
	delayTimer: Timer | undefined
	holdTimer: Timer | undefined
}

let current: Press | null = null

function release() {
	if (!current) return

	clearTimeout(current.delayTimer)
	clearTimeout(current.holdTimer)
	current.card.removeAttribute(PRESSED_ATTRIBUTE)
	document.removeEventListener("pointermove", onPointerMove, LISTENER_OPTIONS)
	current = null
}

function engage(press: Press) {
	press.delayTimer = undefined
	press.pressedAt = performance.now()
	press.card.setAttribute(PRESSED_ATTRIBUTE, "")
}

function onPointerDown(event: PointerEvent) {
	if (event.pointerType === "mouse" || !event.isPrimary || event.button !== 0) return

	release()

	if (!(event.target instanceof Element)) return

	const card = event.target.closest<HTMLElement>(CARD_SELECTOR)
	if (!card) return

	const press: Press = {
		card,
		pointerId: event.pointerId,
		originX: event.clientX,
		originY: event.clientY,
		pressedAt: 0,
		delayTimer: undefined,
		holdTimer: undefined,
	}

	press.delayTimer = setTimeout(() => engage(press), PRESS_DELAY)
	current = press

	document.addEventListener("pointermove", onPointerMove, LISTENER_OPTIONS)
}

function onPointerMove(event: PointerEvent) {
	if (!current || event.pointerId !== current.pointerId) return

	const distance = Math.hypot(
		event.clientX - current.originX,
		event.clientY - current.originY
	)

	if (distance > MOVE_TOLERANCE) release()
}

function onPointerUp(event: PointerEvent) {
	if (!current || event.pointerId !== current.pointerId) return

	if (current.delayTimer !== undefined) {
		clearTimeout(current.delayTimer)
		engage(current)
	}

	const remaining = MIN_HOLD - (performance.now() - current.pressedAt)

	if (remaining <= 0) {
		release()
		return
	}

	current.holdTimer = setTimeout(release, remaining)
}

function onPointerCancel(event: PointerEvent) {
	if (current && event.pointerId === current.pointerId) release()
}

export default defineNuxtPlugin(() => {
	document.addEventListener("pointerdown", onPointerDown, LISTENER_OPTIONS)
	document.addEventListener("pointerup", onPointerUp, LISTENER_OPTIONS)
	document.addEventListener("pointercancel", onPointerCancel, LISTENER_OPTIONS)
})

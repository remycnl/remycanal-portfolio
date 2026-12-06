import type { Ref } from "vue"

const SPRING_STIFFNESS = 0.03
const SPRING_DAMPING = 0.34
const SPRING_REST_DISTANCE = 0.4
const SPRING_REST_SPEED = 0.08
/**
 * Retard maximal d'une carte qui arrive, exprimé en « frames de scroll » :
 * à 10 px/frame, une carte à fond dans la zone d'arrivée accuse 48 × 10 = 480 px de retard.
 * Monte-le pour accentuer l'effet (et allonger le temps de rattrapage).
 */
const LAG = 48
/** Retard max (px). Il y est atteint en douceur : au-delà de 55 % de cette valeur, le retard se compresse progressivement. */
const MAX_OFFSET = 680
const SOFT_START = 0.55
/** Profondeur de la zone d'arrivée, en nombre de cartes au-delà du bord de l'écran. */
const ENTRY_SPAN = 1.3
/**
 * Douceur avec laquelle le facteur de retard d'une carte apparaît (RISE) et se relâche (FALL), par frame à 60 fps.
 * Plus petit = transition plus progressive : la carte ne freine ni ne ré-accélère d'un coup.
 */
const LAG_RISE = 0.045
const LAG_FALL = 0.06
/** Filtre final sur la position affichée : gomme les micro-saccades du drag à la souris (1 = aucun filtre). */
const DISPLAY_FOLLOW = 0.3
/** Vitesse (px/frame) à partir de laquelle le retard est à pleine intensité ; en dessous, il se relâche. */
const MOVING_SPEED = 2
/** Frames d'inertie projetées au relâchement. */
const THROW = 14
/** Résistance quand on tire au-delà des bords (0 = mur, 1 = aucune). */
const RESIST = 0.35
/** Distance (px) avant qu'un appui devienne un drag. */
const DRAG_THRESHOLD = 5
/** Un geste de molette n'est « horizontal » que si deltaX dépasse deltaY de ce facteur : tolère un scroll vertical pas tout à fait droit. */
const WHEEL_RATIO = 2.5
/** Pause (ms) sans événement de molette qui marque la fin d'un geste. */
const WHEEL_IDLE = 160

/** Distance (px) hors écran, à droite, d'où partent les cartes. */
const INTRO_EXTRA = 120
/** Durée (ms) du trajet d'une carte, et délai (ms) entre deux départs. */
const INTRO_DURATION = 1700
const INTRO_STAGGER = 280
/** Hauteur de départ sous la position finale (px) : détermine la courbure de l'arc. */
const INTRO_RISE = 70
/** Inclinaison de départ (deg). */
const INTRO_TILT = 5

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const ease = (t: number) => 0.5 * t + 0.5 * t * t * (3 - 2 * t)
const easeInOutCubic = (t: number) =>
	t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

export function useStaggerCarousel(
	viewport: Ref<HTMLElement | null>,
	track: Ref<HTMLElement | null>,
	bar: Ref<HTMLElement | null>,
	count: () => number
) {
	const dragging = ref(false)
	const canBack = ref(false)
	const canForward = ref(false)
	const ready = ref(false)

	let raf = 0
	let last = 0
	let scroll = 0
	let prev = 0
	let vel = 0
	let glideVelocity = 0
	let dir = 1
	let goal: number | null = null
	let max = 0
	let pitch = 1
	let reduce = false
	let wheelTimer = 0
	let wheelAxis: "x" | "y" | null = null
	let wheelAt = 0
	let intro: "wait" | "play" | "done" = "wait"
	let introRaf = 0
	let introStart = 0
	let introCount = 0
	let introStarts: number[] = []
	let cards: HTMLElement[] = []
	let centers: number[] = []
	let halves: number[] = []
	let lefts: number[] = []
	let snaps: number[] = []
	let offsets: number[] = []
	let lags: number[] = []
	let drawn: number[] = []
	let drag: { id: number; x: number; from: number; moved: boolean } | null = null
	const transforms = new WeakMap<HTMLElement, string>()

	function measure() {
		const view = viewport.value
		const el = track.value
		if (!view || !el) return

		cards = Array.from(el.querySelectorAll<HTMLElement>("[data-card]"))
		const slides = cards.map((card) => card.parentElement as HTMLElement)
		const edge = Number.parseFloat(getComputedStyle(el).paddingLeft) || 0

		centers = slides.map((li) => li.offsetLeft + li.offsetWidth / 2)
		halves = slides.map((li) => li.offsetWidth / 2)
		lefts = slides.map((li) => li.offsetLeft)
		pitch = Math.max((centers[1] ?? 0) - (centers[0] ?? 0), 1)
		max = Math.max(el.offsetWidth - view.clientWidth, 0)
		snaps = slides.map((li) => clamp(li.offsetLeft - edge, 0, max))
		scroll = clamp(scroll, 0, max)
		if (goal !== null) goal = clamp(goal, 0, max)
		prev = scroll
		canBack.value = scroll > 1
		canForward.value = scroll < max - 1
		offsets = cards.map(() => 0)
		lags = cards.map(() => 0)
		drawn = cards.map(() => 0)
	}

	function nearest(x: number) {
		return snaps.reduce((best, p) => (Math.abs(p - x) < Math.abs(best - x) ? p : best), snaps[0] ?? 0)
	}

	const pose = (x: number, y: number, r: number) =>
		`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${r.toFixed(3)}deg)`

	function setTransform(card: HTMLElement, transform: string) {
		if (transforms.get(card) === transform) return
		transforms.set(card, transform)
		card.style.transform = transform
	}

	function setWillChange(card: HTMLElement, active: boolean) {
		const value = active ? "transform" : ""
		if (card.style.willChange !== value) card.style.willChange = value
	}

	function prepareIntro() {
		const view = viewport.value
		if (!view) return
		const vw = view.clientWidth

		introCount = lefts.filter((left) => left - scroll < vw).length
		introStarts = lefts.map((left) => vw + INTRO_EXTRA - (left - scroll))

		for (let i = 0; i < cards.length; i++) {
			const card = cards[i]
			const from = introStarts[i]
			if (!card) continue
			setTransform(
				card,
				i < introCount && from !== undefined ? pose(from, INTRO_RISE, INTRO_TILT) : ""
			)
		}
	}

	function playIntro() {
		if (intro !== "wait") return
		intro = "play"
		for (let i = 0; i < introCount; i++) {
			const card = cards[i]
			if (card) setWillChange(card, true)
		}
		introStart = performance.now()
		introRaf = requestAnimationFrame(introFrame)
	}

	function introFrame(now: number) {
		introRaf = 0
		const t = now - introStart
		let running = false

		for (let i = 0; i < introCount; i++) {
			const card = cards[i]
			const from = introStarts[i]
			if (!card || from === undefined) continue

			const a = clamp((t - i * INTRO_STAGGER) / INTRO_DURATION, 0, 1)
			const left = 1 - easeInOutCubic(a)

			setTransform(
				card,
				a < 1 ? pose(from * left, INTRO_RISE * left * left, INTRO_TILT * left) : ""
			)
			if (a < 1) running = true
		}

		if (running) introRaf = requestAnimationFrame(introFrame)
		else finishIntro()
	}

	function finishIntro() {
		cancelAnimationFrame(introRaf)
		introRaf = 0
		for (const card of cards) {
			setTransform(card, "")
			setWillChange(card, false)
		}
		offsets = cards.map(() => 0)
		lags = cards.map(() => 0)
		drawn = cards.map(() => 0)
		intro = "done"
		ready.value = true
		wake()
	}

	function wake() {
		if (raf) return
		last = performance.now()
		raf = requestAnimationFrame(frame)
	}

	function stagger(width: number, dt: number, delta: number) {
		let busy = false
		const reach = pitch * ENTRY_SPAN
		const moving = ease(clamp(Math.abs(vel) / MOVING_SPEED, 0, 1))
		const soft = MAX_OFFSET * SOFT_START
		const display = 1 - Math.pow(1 - DISPLAY_FOLLOW, dt)
		const rise = 1 - Math.pow(1 - LAG_RISE, dt)
		const fall = 1 - Math.pow(1 - LAG_FALL, dt)

		for (let i = 0; i < cards.length; i++) {
			const card = cards[i]
			const center = centers[i]
			const half = halves[i]
			if (!card || center === undefined || half === undefined) continue

			const onScreen = center - scroll
			const entry = dir > 0 ? onScreen - (width - half) : half - onScreen
			const t = ease(clamp(entry / reach, 0, 1))
			const lagFrom = lags[i] ?? 0
			const offset = offsets[i] ?? 0
			const from = drawn[i] ?? 0
			if (t === 0 && lagFrom === 0 && offset === 0 && from === 0) {
				setWillChange(card, false)
				setTransform(card, "")
				continue
			}

			const lagGoal = LAG * t * moving
			const lag = lagFrom + (lagGoal - lagFrom) * (lagGoal > lagFrom ? rise : fall)
			lags[i] = lag

			let late = (offset + delta) * Math.pow(lag / (1 + lag), dt)

			const size = Math.abs(late)
			if (size > soft) {
				const room = MAX_OFFSET - soft
				late = Math.sign(late) * (soft + room * Math.tanh((size - soft) / room))
			}
			if (Math.abs(late) < 0.2) late = 0
			offsets[i] = late

			let shown = from + (late - from) * display
			if (late === 0 && Math.abs(shown) < 0.1) shown = 0
			drawn[i] = shown
			if (shown !== 0) busy = true

			setWillChange(card, shown !== 0)
			setTransform(card, shown ? `translate3d(${shown.toFixed(2)}px,0,0)` : "")
		}

		return busy
	}

	function frame(now: number) {
		raf = 0
		const view = viewport.value
		const el = track.value
		if (!view || !el) return

		const dt = clamp((now - last) / 16.667, 0.25, 3)
		last = now

		if (goal !== null && !drag) {
			const target = goal
			const diff = target - scroll
			glideVelocity +=
				(diff * SPRING_STIFFNESS - glideVelocity * SPRING_DAMPING) * dt
			const next = scroll + glideVelocity * dt
			const crossed = (diff > 0 && next >= target) || (diff < 0 && next <= target)
			if (
				crossed ||
				(Math.abs(diff) < SPRING_REST_DISTANCE &&
					Math.abs(glideVelocity) < SPRING_REST_SPEED)
			) {
				scroll = target
				goal = null
				glideVelocity = 0
			} else {
				scroll = next
			}
		}

		const delta = scroll - prev
		vel += ((scroll - prev) / dt - vel) * (1 - Math.pow(1 - 0.3, dt))
		prev = scroll
		if (Math.abs(vel) < 0.02) vel = 0
		else dir = Math.sign(vel)

		const busy = reduce || intro !== "done" ? false : stagger(view.clientWidth, dt, delta)

		setTransform(el, `translate3d(${(-scroll).toFixed(2)}px,0,0)`)
		const hasBack = scroll > 1
		const hasForward = scroll < max - 1
		if (canBack.value !== hasBack) canBack.value = hasBack
		if (canForward.value !== hasForward) canForward.value = hasForward
		if (bar.value) {
			const progress = max > 0 ? clamp(scroll / max, 0, 1) : 0
			const transform = `scaleX(${progress})`
			setTransform(bar.value, transform)
		}

		if (busy || vel !== 0 || goal !== null) raf = requestAnimationFrame(frame)
	}

	function glideTo(target: number) {
		const destination = clamp(target, 0, max)
		goal = destination
		if (reduce) {
			scroll = destination
			goal = null
			glideVelocity = 0
		} else {
			glideVelocity = (destination - scroll) * vel > 0 ? vel : 0
		}
		wake()
	}

	function go(direction: -1 | 1) {
		if (intro !== "done") finishIntro()
		const from = goal ?? scroll
		const next =
			direction > 0
				? snaps.find((p) => p > from + 2)
				: [...snaps].reverse().find((p) => p < from - 2)
		if (next !== undefined) glideTo(next)
	}

	function rubber(value: number) {
		if (value < 0) return value * RESIST
		if (value > max) return max + (value - max) * RESIST
		return value
	}

	function onPointerDown(e: PointerEvent) {
		if (e.pointerType === "mouse" && e.button !== 0) return

		if (intro !== "done") finishIntro()
		goal = null
		drag = { id: e.pointerId, x: e.clientX, from: scroll, moved: false }
		wake()
	}

	function onPointerMove(e: PointerEvent) {
		if (!drag || e.pointerId !== drag.id) return
		const dx = e.clientX - drag.x
		if (!drag.moved) {
			if (Math.abs(dx) < DRAG_THRESHOLD) return
			drag.moved = true
			dragging.value = true
			viewport.value?.setPointerCapture(e.pointerId)
		}
		scroll = rubber(drag.from - dx)
		wake()
	}

	function onPointerUp(e: PointerEvent) {
		if (!drag || e.pointerId !== drag.id) return
		const moved = drag.moved
		drag = null
		dragging.value = false
		if (moved) glideTo(nearest(clamp(scroll + vel * THROW, 0, max)))
	}

	function onWheel(e: WheelEvent) {
		const ax = Math.abs(e.deltaX)
		const ay = Math.abs(e.deltaY)

		if (e.timeStamp - wheelAt > WHEEL_IDLE) wheelAxis = null
		wheelAt = e.timeStamp
		if (!wheelAxis) {
			if (ax + ay < 2) return
			wheelAxis = ax > ay * WHEEL_RATIO ? "x" : "y"
		}
		if (wheelAxis === "y") return

		if (intro !== "done") finishIntro()
		e.preventDefault()
		goal = null
		scroll = clamp(scroll + e.deltaX, 0, max)
		wake()
		window.clearTimeout(wheelTimer)
		wheelTimer = window.setTimeout(() => glideTo(nearest(clamp(scroll + vel * THROW, 0, max))), 120)
	}

	watch(
		[viewport, count],
		([view], _old, onCleanup) => {
			if (!view) return
			reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches

			measure()
			if (reduce) finishIntro()
			else if (intro === "wait") prepareIntro()
			wake()

			const resizer = new ResizeObserver(() => {
				measure()
				if (intro === "wait") prepareIntro()
				wake()
			})
			resizer.observe(view)

			let visible: IntersectionObserver | null = null
			if (intro === "wait") {
				visible = new IntersectionObserver(
					(entries) => {
						if (!entries.some((entry) => entry.isIntersecting)) return
						visible?.disconnect()
						playIntro()
					},
					{ threshold: 0.3 }
				)
				visible.observe(view)
			}

			onCleanup(() => {
				resizer.disconnect()
				visible?.disconnect()
			})
		},
		{ flush: "post" }
	)

	onBeforeUnmount(() => {
		cancelAnimationFrame(raf)
		cancelAnimationFrame(introRaf)
		raf = 0
		introRaf = 0
		window.clearTimeout(wheelTimer)
	})

	return { dragging, canBack, canForward, ready, go, onPointerDown, onPointerMove, onPointerUp, onWheel }
}
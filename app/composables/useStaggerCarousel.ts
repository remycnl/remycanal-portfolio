import type { Ref } from "vue"

const SPRING_STIFFNESS = 0.03
const SPRING_DAMPING = 0.34
const SPRING_REST_DISTANCE = 0.4
const SPRING_REST_SPEED = 0.08

/** Décalage (px) d'une carte tout juste entrante : elle arrive en retard, derrière le mouvement. */
const ENTRY_OFFSET = 210
/** Échelle d'une carte tout juste entrante : elle grossit jusqu'à 1 en s'installant. */
const ENTRY_SCALE = 0.86
/** Profondeur de la zone d'arrivée, en nombre de cartes au-delà du bord de l'écran. */
const ENTRY_SPAN = 1.3
/**
 * Raideur du ressort de décalage (par frame à 60 fps).
 * NEAR : carte déjà bien entrée (elle se cale vite). FAR : carte qui vient d'arriver (elle traîne).
 * L'écart entre les deux crée le retard en cascade entre cartes voisines.
 */
const FOLLOW_NEAR = 0.15
const FOLLOW_FAR = 0.055
/** Raideur du ressort d'échelle. */
const SCALE_STIFFNESS = 0.1
/** Amortissement des ressorts (1 = critique, sans rebond ; un peu en dessous = fin du mouvement plus vivante). */
const DAMPING_RATIO = 0.92
const SCALE_DAMPING_RATIO = 1
/** Seuils de repos des ressorts : en dessous, la carte se cale et ne coûte plus rien. */
const REST_OFFSET = 0.05
const REST_OFFSET_SPEED = 0.01
const REST_SCALE = 0.0004
const REST_SCALE_SPEED = 0.0004
/** Seuils d'écriture : on ne touche pas au DOM pour un changement imperceptible. */
const WRITE_OFFSET = 0.02
const WRITE_SCALE = 0.0002
/**
 * Vitesse (px/frame) à partir de laquelle l'effet s'active (MIN) et atteint sa pleine intensité (FULL).
 * Au-dessus de FULL l'effet est strictement identique ; en dessous de MIN, il se relâche.
 */
const MOVE_MIN = 0.4
const MOVE_FULL = 1.5
/** Douceur d'apparition (RISE) et de disparition (FALL) de l'effet global, par frame à 60 fps. */
const GATE_RISE = 0.2
const GATE_FALL = 0.07
/**
 * Les cartes situées plus loin que (leur largeur + CULL_REACH × la zone d'arrivée) hors écran
 * ne sont pas animées : elles sont invisibles, et leur ressort a le temps de se charger avant qu'elles entrent.
 */
const CULL_REACH = 2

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

const OFFSET_DAMPING_BASE = 2 * DAMPING_RATIO
const SCALE_DAMPING = 2 * SCALE_DAMPING_RATIO * Math.sqrt(SCALE_STIFFNESS)

const clamp = (value: number, min: number, max: number) =>
	Math.min(max, Math.max(min, value))
const ease = (t: number) => 0.5 * t + 0.5 * t * t * (3 - 2 * t)
const easeInOutCubic = (t: number) =>
	t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

type CardState = {
	x: number
	vx: number
	s: number
	vs: number
	live: boolean
	lx: number
	ls: number
}

const createState = (): CardState => ({
	x: 0,
	vx: 0,
	s: 1,
	vs: 0,
	live: false,
	lx: 0,
	ls: 1,
})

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
	let gate = 0
	let glideVelocity = 0
	let dir = 1
	let goal: number | null = null
	let max = 0
	let pitch = 1
	let width = 0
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
	let states: CardState[] = []
	let drag: { id: number; x: number; from: number; moved: boolean } | null = null
	const transforms = new WeakMap<HTMLElement, string>()

	function resetCards() {
		for (const card of cards) {
			setTransform(card, "")
			setWillChange(card, false)
		}
		states = cards.map(createState)
	}

	function measure() {
		const view = viewport.value
		const el = track.value
		if (!view || !el) return

		cards = Array.from(el.querySelectorAll<HTMLElement>("[data-card]"))
		const slides = cards.map((card) => card.parentElement as HTMLElement)
		const edge = Number.parseFloat(getComputedStyle(el).paddingLeft) || 0

		width = view.clientWidth
		centers = slides.map((li) => li.offsetLeft + li.offsetWidth / 2)
		halves = slides.map((li) => li.offsetWidth / 2)
		lefts = slides.map((li) => li.offsetLeft)
		pitch = Math.max((centers[1] ?? 0) - (centers[0] ?? 0), 1)
		max = Math.max(el.offsetWidth - width, 0)
		snaps = slides.map((li) => clamp(li.offsetLeft - edge, 0, max))
		scroll = clamp(scroll, 0, max)
		if (goal !== null) goal = clamp(goal, 0, max)
		prev = scroll
		canBack.value = scroll > 1
		canForward.value = scroll < max - 1

		if (intro === "done") resetCards()
		else states = cards.map(createState)
	}

	function nearest(x: number) {
		return snaps.reduce(
			(best, p) => (Math.abs(p - x) < Math.abs(best - x) ? p : best),
			snaps[0] ?? 0
		)
	}

	const pose = (x: number, y: number, r: number) =>
		`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${r.toFixed(3)}deg)`

	const entryPose = (x: number, s: number) =>
		`translate3d(${x.toFixed(2)}px,0,0) scale(${s.toFixed(4)})`

	function setTransform(el: HTMLElement, transform: string) {
		if (transforms.get(el) === transform) return
		transforms.set(el, transform)
		el.style.transform = transform
	}

	function setWillChange(card: HTMLElement, active: boolean) {
		const value = active ? "transform" : ""
		if (card.style.willChange !== value) card.style.willChange = value
	}

	function prepareIntro() {
		const vw = width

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
		resetCards()
		intro = "done"
		ready.value = true
		wake()
	}

	function wake() {
		if (raf) return
		last = performance.now()
		raf = requestAnimationFrame(frame)
	}

	function stagger(dt: number) {
		let busy = false
		const reach = pitch * ENTRY_SPAN
		const cull = reach * CULL_REACH

		for (let i = 0; i < cards.length; i++) {
			const card = cards[i]
			const st = states[i]
			const center = centers[i]
			const half = halves[i]
			if (!card || !st || center === undefined || half === undefined) continue

			const onScreen = center - scroll
			const entry = dir > 0 ? onScreen - (width - half) : half - onScreen

			if (entry > half * 2 + cull) continue

			const depth = entry > 0 ? ease(Math.min(entry / reach, 1)) : 0
			const strength = depth * gate

			if (strength === 0 && !st.live) continue

			const goalX = dir * ENTRY_OFFSET * strength
			const goalS = 1 - (1 - ENTRY_SCALE) * strength

			const k = FOLLOW_NEAR + (FOLLOW_FAR - FOLLOW_NEAR) * depth
			const c = OFFSET_DAMPING_BASE * Math.sqrt(k)

			st.vx += ((goalX - st.x) * k - st.vx * c) * dt
			st.x += st.vx * dt
			st.vs += ((goalS - st.s) * SCALE_STIFFNESS - st.vs * SCALE_DAMPING) * dt
			st.s += st.vs * dt

			const settled =
				Math.abs(goalX - st.x) < REST_OFFSET &&
				Math.abs(st.vx) < REST_OFFSET_SPEED &&
				Math.abs(goalS - st.s) < REST_SCALE &&
				Math.abs(st.vs) < REST_SCALE_SPEED

			if (settled) {
				st.x = goalX
				st.s = goalS
				st.vx = 0
				st.vs = 0
			} else {
				busy = true
			}

			if (settled && strength === 0) {
				st.live = false
				st.lx = 0
				st.ls = 1
				setTransform(card, "")
				setWillChange(card, false)
				continue
			}

			if (!st.live) {
				st.live = true
				setWillChange(card, true)
			}

			if (Math.abs(st.x - st.lx) > WRITE_OFFSET || Math.abs(st.s - st.ls) > WRITE_SCALE) {
				st.lx = st.x
				st.ls = st.s
				setTransform(card, entryPose(st.x, st.s))
			}
		}

		return busy
	}

	function frame(now: number) {
		raf = 0
		const el = track.value
		if (!viewport.value || !el) return

		const dt = clamp((now - last) / 16.667, 0.25, 3)
		last = now

		if (goal !== null && !drag) {
			const target = goal
			const diff = target - scroll
			glideVelocity += (diff * SPRING_STIFFNESS - glideVelocity * SPRING_DAMPING) * dt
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

		vel += ((scroll - prev) / dt - vel) * (1 - Math.pow(1 - 0.3, dt))
		prev = scroll
		if (Math.abs(vel) < 0.02) vel = 0
		else dir = Math.sign(vel)

		const moving = ease(clamp((Math.abs(vel) - MOVE_MIN) / (MOVE_FULL - MOVE_MIN), 0, 1))
		gate +=
			(moving - gate) * (1 - Math.pow(1 - (moving > gate ? GATE_RISE : GATE_FALL), dt))
		if (gate < 0.001) gate = 0

		const busy = reduce || intro !== "done" ? false : stagger(dt)

		setTransform(el, `translate3d(${(-scroll).toFixed(2)}px,0,0)`)
		const hasBack = scroll > 1
		const hasForward = scroll < max - 1
		if (canBack.value !== hasBack) canBack.value = hasBack
		if (canForward.value !== hasForward) canForward.value = hasForward
		if (bar.value) {
			const progress = max > 0 ? clamp(scroll / max, 0, 1) : 0
			setTransform(bar.value, `scaleX(${progress.toFixed(4)})`)
		}

		if (busy || vel !== 0 || goal !== null || gate !== 0)
			raf = requestAnimationFrame(frame)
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
		wheelTimer = window.setTimeout(
			() => glideTo(nearest(clamp(scroll + vel * THROW, 0, max))),
			120
		)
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

	return {
		dragging,
		canBack,
		canForward,
		ready,
		go,
		onPointerDown,
		onPointerMove,
		onPointerUp,
		onWheel,
	}
}

import type { Ref } from "vue"

const SPRING_STIFFNESS = 0.03
const SPRING_DAMPING = 0.34
const SPRING_REST_DISTANCE = 0.4
const SPRING_REST_SPEED = 0.08

type EntryTuning = {
	/** Décalage (px) d'une carte tout juste entrante : elle arrive en retard, derrière le mouvement. */
	offset: number
	/** Échelle d'une carte tout juste entrante : elle grossit jusqu'à 1 en s'installant. */
	scale: number
	/** Profondeur de la zone d'arrivée, en nombre de cartes au-delà du bord de l'écran. */
	span: number
	/** Raideur du ressort de décalage pour une carte qui vient d'arriver (plus bas = traîne plus). */
	followFar: number
	/** Raideur du ressort de décalage pour une carte déjà bien entrée : elle se cale plus ou moins vite. */
	followNear: number
	/** Raideur du ressort d'échelle (plus bas = la carte grossit plus lentement jusqu'à 1). */
	scaleStiffness: number
	/** Amortissement du ressort de décalage (1 = critique, sans rebond ; en dessous = un peu de rebond). */
	damping: number
	/** Douceur d'apparition de l'effet global, par frame à 60 fps (plus bas = montée plus progressive). */
	gateRise: number
	/** Douceur de disparition de l'effet global, par frame à 60 fps (plus bas = le relâchement dure plus longtemps). */
	gateFall: number
}

/** Réglages de l'effet d'arrivée des cartes, selon le device. */
const ENTRY_MOBILE: EntryTuning = {
	offset: 210,
	scale: 0.86,
	span: 1.3,
	followFar: 0.055,
	followNear: 0.15,
	scaleStiffness: 0.1,
	damping: 0.92,
	gateRise: 0.2,
	gateFall: 0.07,
}
const ENTRY_DESKTOP: EntryTuning = {
	offset: 800,
	scale: 0.68,
	span: 2.3,
	followFar: 0.026,
	followNear: 0.07,
	scaleStiffness: 0.055,
	damping: 1,
	gateRise: 0.2,
	gateFall: 0.035,
}
/** Largeur du viewport (px) à partir de laquelle on applique les réglages desktop. */
const DESKTOP_MIN_WIDTH = 1024

/** Amortissement du ressort d'échelle (1 = critique, sans rebond). */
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
/** Fenêtre (ms) après un drag pendant laquelle le clic « fantôme » du relâchement est ignoré. */
const CLICK_GUARD_MS = 80

/** Distance (px) hors écran, à droite, d'où partent les cartes. */
const INTRO_EXTRA = 120
/** Durée (ms) du trajet d'une carte, et délai (ms) entre deux départs. */
const INTRO_DURATION = 1700
const INTRO_STAGGER = 280
/** Hauteur de départ sous la position finale (px) : détermine la courbure de l'arc. */
const INTRO_RISE = 70
/** Inclinaison de départ (deg). */
const INTRO_TILT = 5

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

type DragSession = {
	/** pointerId suivi : tout autre pointeur (second doigt) est ignoré. */
	id: number
	/** Position X de référence du drag (recalée au franchissement du seuil : pas de saut). */
	x: number
	/** Scroll au moment de l'appui. */
	from: number
	moved: boolean
	/** Le viewport a capturé le pointeur (souris / stylet uniquement). */
	captured: boolean
	/** Destination d'un glisse interrompu par l'appui : si c'est un simple tap, on la reprend. */
	resume: number | null
}

export function useStaggerCarousel(
	viewport: Ref<HTMLElement | null>,
	track: Ref<HTMLElement | null>,
	count: () => number
) {
	const dragging = shallowRef(false)
	const canBack = shallowRef(false)
	const canForward = shallowRef(false)
	const ready = shallowRef(false)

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
	let trackWidth = 0
	let measureRaf = 0
	let teardown: (() => void) | null = null
	let reduce = false
	let tune: EntryTuning = ENTRY_MOBILE
	let clickGuard = false
	let clickGuardTimer = 0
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
	let drag: DragSession | null = null
	const transforms = new WeakMap<HTMLElement, string>()

	function resetCards() {
		for (const card of cards) {
			setTransform(card, "")
			setWillChange(card, false)
		}
		states = cards.map(createState)
	}

	/**
	 * Mesure la géométrie du carousel. Appelable à tout moment, autant de fois que nécessaire :
	 * elle ne réinitialise les cartes que si leur liste (ou le réglage mobile/desktop) a réellement changé.
	 * On part des <li> du track, pas de [data-card] : le drag et les snaps marchent même si une carte
	 * n'est pas encore rendue.
	 */
	function measure() {
		const view = viewport.value
		const el = track.value
		if (!view || !el) return

		const slides = Array.from(el.children).filter(
			(node): node is HTMLElement => node instanceof HTMLElement
		)
		const nextCards = slides.map(
			(li) => li.querySelector<HTMLElement>("[data-card]") ?? li
		)
		const edge = Number.parseFloat(getComputedStyle(el).paddingLeft) || 0
		const nextTune = view.clientWidth >= DESKTOP_MIN_WIDTH ? ENTRY_DESKTOP : ENTRY_MOBILE
		const sameCards =
			nextCards.length === cards.length && nextCards.every((card, i) => card === cards[i])
		const sameTune = nextTune === tune

		cards = nextCards
		width = view.clientWidth
		trackWidth = el.offsetWidth
		tune = nextTune
		centers = slides.map((li) => li.offsetLeft + li.offsetWidth / 2)
		halves = slides.map((li) => li.offsetWidth / 2)
		lefts = slides.map((li) => li.offsetLeft)
		pitch = Math.max((centers[1] ?? 0) - (centers[0] ?? 0), 1)
		max = Math.max(trackWidth - width, 0)
		snaps = slides.map((li) => clamp(li.offsetLeft - edge, 0, max))
		scroll = clamp(scroll, 0, max)
		if (goal !== null) goal = clamp(goal, 0, max)
		prev = scroll
		canBack.value = scroll > 1
		canForward.value = scroll < max - 1

		if (!sameCards && intro === "play") {
			finishIntro()
		} else if (!sameCards || !sameTune || states.length !== cards.length) {
			if (intro === "done") resetCards()
			else states = cards.map(createState)
		}
	}

	/**
	 * Garde-fou : si la géométrie mesurée ne correspond plus au DOM (arrivée par un lien Nuxt pendant une
	 * transition de page, polices ou cartes qui arrivent après le montage…), on remesure juste avant d'agir.
	 * Une interaction repose donc toujours sur des mesures fraîches, jamais sur celles du montage.
	 */
	function ensureFresh() {
		const view = viewport.value
		const el = track.value
		if (!view || !el) return

		if (
			view.clientWidth !== width ||
			el.offsetWidth !== trackWidth ||
			el.children.length !== cards.length
		) {
			measure()
			if (intro === "wait") prepareIntro()
		}
	}

	/** Remesure au prochain frame (plusieurs déclencheurs dans le même frame = une seule mesure). */
	function scheduleMeasure() {
		if (measureRaf) return
		measureRaf = requestAnimationFrame(() => {
			measureRaf = 0
			if (!viewport.value || !track.value) return
			measure()
			if (intro === "wait") prepareIntro()
			wake()
		})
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
		const reach = pitch * tune.span
		const cull = reach * CULL_REACH
		const scaleDamping = 2 * SCALE_DAMPING_RATIO * Math.sqrt(tune.scaleStiffness)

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

			const goalX = dir * tune.offset * strength
			const goalS = 1 - (1 - tune.scale) * strength

			const k = tune.followNear + (tune.followFar - tune.followNear) * depth
			const c = 2 * tune.damping * Math.sqrt(k)

			st.vx += ((goalX - st.x) * k - st.vx * c) * dt
			st.x += st.vx * dt
			st.vs += ((goalS - st.s) * tune.scaleStiffness - st.vs * scaleDamping) * dt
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
			(moving - gate) *
			(1 - Math.pow(1 - (moving > gate ? tune.gateRise : tune.gateFall), dt))
		if (gate < 0.001) gate = 0

		const busy = reduce || intro !== "done" ? false : stagger(dt)

		setTransform(el, `translate3d(${(-scroll).toFixed(2)}px,0,0)`)
		const hasBack = scroll > 1
		const hasForward = scroll < max - 1
		if (canBack.value !== hasBack) canBack.value = hasBack
		if (canForward.value !== hasForward) canForward.value = hasForward

		if (busy || vel !== 0 || goal !== null || gate !== 0 || drag)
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
		ensureFresh()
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

	/* ---------------------------------------------------------------------- */
	/*  Drag                                                                  */
	/*                                                                        */
	/*  Fiabilité : on n'utilise PAS la capture de pointeur comme mécanisme   */
	/*  de suivi. Au pointerdown on pose des listeners sur `window`, qui      */
	/*  reçoivent les événements quel que soit l'élément touché (le tactile   */
	/*  capture implicitement sur l'élément sous le doigt), et on les retire  */
	/*  à la fin du geste. Plus de lostpointercapture, plus d'événement perdu */
	/*  ou doublé selon l'appareil.                                           */
	/* ---------------------------------------------------------------------- */

	function listen() {
		window.addEventListener("pointermove", onDragMove, { passive: true })
		window.addEventListener("pointerup", onDragEnd)
		window.addEventListener("pointercancel", onDragEnd)
		window.addEventListener("blur", onDragAbort)
		document.addEventListener("visibilitychange", onDragAbort)
	}

	function unlisten() {
		window.removeEventListener("pointermove", onDragMove)
		window.removeEventListener("pointerup", onDragEnd)
		window.removeEventListener("pointercancel", onDragEnd)
		window.removeEventListener("blur", onDragAbort)
		document.removeEventListener("visibilitychange", onDragAbort)
	}

	/** Termine toujours le geste de la même façon : retire les listeners, libère la capture, cale la position. */
	function stopDrag(settle = true) {
		const session = drag
		if (!session) return

		drag = null
		unlisten()
		dragging.value = false

		if (session.captured) {
			try {
				viewport.value?.releasePointerCapture(session.id)
			} catch {
				/* le pointeur n'est plus actif : rien à libérer */
			}
		}

		if (!settle) return

		if (session.moved) {
			/* Le relâchement d'un drag ne doit pas déclencher un clic sur la carte survolée. */
			clickGuard = true
			window.clearTimeout(clickGuardTimer)
			clickGuardTimer = window.setTimeout(() => (clickGuard = false), CLICK_GUARD_MS)

			glideTo(nearest(clamp(scroll + vel * THROW, 0, max)))
		} else if (session.resume !== null) {
			/* Simple tap pendant un glisse : on le reprend, le carousel ne reste jamais entre deux cartes. */
			glideTo(session.resume)
		}
	}

	function onPointerDown(e: PointerEvent) {
		if (!e.isPrimary) return
		if (e.pointerType === "mouse" && e.button !== 0) return

		/* Un geste précédent resté ouvert (pointerup perdu) ne doit jamais bloquer le suivant. */
		stopDrag(false)
		ensureFresh()

		if (intro !== "done") finishIntro()
		clickGuard = false

		const resume = goal
		goal = null
		glideVelocity = 0

		drag = {
			id: e.pointerId,
			x: e.clientX,
			from: scroll,
			moved: false,
			captured: false,
			resume,
		}
		listen()
		wake()
	}

	function onDragMove(e: PointerEvent) {
		const session = drag
		if (!session || e.pointerId !== session.id) return

		/* Souris relâchée hors de la fenêtre : aucun pointerup n'arrive, on le détecte ici. */
		if (e.pointerType === "mouse" && e.buttons === 0) {
			stopDrag()
			return
		}

		if (!session.moved) {
			if (Math.abs(e.clientX - session.x) < DRAG_THRESHOLD) return

			session.moved = true
			dragging.value = true
			/* Le drag démarre à partir d'ici : pas de saut de DRAG_THRESHOLD px au franchissement du seuil. */
			session.x = e.clientX

			/* Souris / stylet : on garde le geste même hors de la fenêtre. Le tactile capture déjà implicitement. */
			if (e.pointerType !== "touch") {
				try {
					viewport.value?.setPointerCapture(e.pointerId)
					session.captured = true
				} catch {
					/* pointeur déjà inactif : les listeners window suffisent */
				}
			}
		}

		scroll = rubber(session.from - (e.clientX - session.x))
		wake()
	}

	function onDragEnd(e: PointerEvent) {
		if (!drag || e.pointerId !== drag.id) return
		stopDrag()
	}

	function onDragAbort() {
		stopDrag()
	}

	function onClickCapture(e: MouseEvent) {
		if (!clickGuard) return
		clickGuard = false
		e.preventDefault()
		e.stopPropagation()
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

			/*
			 * Remesure automatique à chaque changement réel de taille ou de contenu : le ResizeObserver
			 * se déclenche aussi une première fois une fois le layout posé (c'est ce qui répare une
			 * mesure faite trop tôt), et ne réagit pas à la barre d'URL mobile (hauteur de la fenêtre seule).
			 */
			const el = track.value
			const resize = new ResizeObserver(scheduleMeasure)
			resize.observe(view)
			if (el) {
				resize.observe(el)
				for (const li of Array.from(el.children)) resize.observe(li)
			}

			const mutations = new MutationObserver(scheduleMeasure)
			if (el) mutations.observe(el, { childList: true })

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

			teardown = () => {
				resize.disconnect()
				mutations.disconnect()
				visible?.disconnect()
				cancelAnimationFrame(measureRaf)
				measureRaf = 0
			}

			onCleanup(() => {
				teardown?.()
				teardown = null
			})
		},
		{ flush: "post" }
	)

	onBeforeUnmount(() => {
		stopDrag(false)
		teardown?.()
		teardown = null
		cancelAnimationFrame(raf)
		cancelAnimationFrame(introRaf)
		raf = 0
		introRaf = 0
		window.clearTimeout(clickGuardTimer)
	})

	return {
		dragging,
		canBack,
		canForward,
		ready,
		go,
		onPointerDown,
		onClickCapture,
	}
}

<template>
	<section
		ref="rootEl"
		class="services section-p-xy relative overflow-clip text-white [--overlap:3vw] [--pad:1.5rem] [--stack-step:0.875rem] [--stack-top:7rem] lg:[--pad:clamp(1.25rem,2vw,2rem)]"
		aria-labelledby="services-title"
	>
		<span
			class="font-vg5000 box-fit bg-black-light text-lime mb-6 inline-block w-fit rounded-sm text-xs [--fit-x:1em] [--fit-y:0.6em] sm:text-sm"
			v-text-reveal="{ theme: 'white' }"
		>
			{{ t("about.services.tag") }}
		</span>
		<h2
			id="services-title"
			class="font-lineal-black text-[clamp(2.25rem,8.5vw,10rem)] leading-[0.82] font-normal tracking-[-0.035em] uppercase"
		>
			{{ t("about.services.title") }}
		</h2>
		<p
			v-text-reveal
			class="mt-6 max-w-[30ch] text-lg leading-snug text-white/60 md:text-xl lg:ml-auto"
		>
			{{ t("about.services.subtitle") }}
		</p>

		<ul
			ref="rowEl"
			class="relative mx-auto mt-[8vh] flex max-w-136 flex-col lg:mt-[10vh] lg:max-w-none lg:flex-row lg:px-[4vw]"
			:style="{ '--last': `${services.length - 1}` }"
		>
			<li
				v-for="(service, index) in services"
				:key="service.id"
				ref="cards"
				data-card
				class="sticky top-[calc(var(--stack-top)+var(--i)*var(--stack-step))] mt-[10svh] mb-[calc((var(--last)-var(--i))*var(--stack-step))] origin-[50%_0%] first:mt-0 lg:relative lg:top-auto lg:mt-0 lg:mb-0 lg:-ml-(--overlap) lg:flex lg:min-w-0 lg:flex-1 lg:origin-[50%_85%] lg:will-change-transform lg:first:ml-0 lg:even:top-[6vh]"
				:style="cardStyle(service, index)"
			>
				<article
					class="relative flex min-h-[min(26rem,66svh)] items-center justify-center rounded-[1.75rem] px-(--pad) py-[calc(var(--pad)*2+2.5rem)] shadow-[0_-1rem_2.5rem_-1rem_rgb(0_0_0/0.45)] lg:min-h-[clamp(24rem,28vw,34rem)] lg:min-w-0 lg:flex-auto lg:shadow-[-1rem_0_2.5rem_-1.25rem_rgb(0_0_0/0.4)] lg:motion-safe:animate-[service-float_var(--dur)_ease-in-out_var(--delay)_infinite_alternate]"
					:class="[service.bg, service.fg]"
				>
					<!-- Pixels : haut droite + bas gauche (relatifs à la carte) -->
					<svg
						v-for="corner in CORNERS"
						:key="corner"
						class="absolute size-9 opacity-90 lg:size-[clamp(1.75rem,2.4vw,2.75rem)]"
						:class="corner"
						viewBox="0 0 5 5"
						fill="currentColor"
						aria-hidden="true"
					>
						<rect
							v-for="([x, y, o], p) in PIXELS"
							:key="p"
							:x="x + 0.06"
							:y="y + 0.06"
							width="0.88"
							height="0.88"
							:opacity="o"
							:style="{ '--p': `${x + y}` }"
						/>
					</svg>

					<!-- Titre : haut gauche -->
					<h3 data-title="top" :class="[TITLE, 'top-(--pad) left-(--pad)']">
						{{ t(`about.services.items.${service.id}.title`) }}
					</h3>

					<!-- Texte centré sur la carte entière -->
					<p
						data-lead
						class="max-w-[20ch] text-center text-lg leading-snug text-balance lg:text-[clamp(0.9375rem,1.15vw,1.25rem)]"
					>
						{{ t(`about.services.items.${service.id}.lead`) }}
					</p>

					<!-- Titre : bas droite, retourné -->
					<h3
						data-title="bottom"
						:class="[TITLE, 'right-(--pad) bottom-(--pad) rotate-180']"
						aria-hidden="true"
					>
						{{ t(`about.services.items.${service.id}.title`) }}
					</h3>

					<span
						data-dim
						class="pointer-events-none absolute inset-0 rounded-[inherit] bg-black opacity-0"
						aria-hidden="true"
					/>
				</article>
			</li>
			<li class="h-[30svh] lg:hidden" aria-hidden="true" />
		</ul>
	</section>
</template>

<script lang="ts" setup>
interface Service {
	/** Sert de clé et de chemin i18n : `about.services.items.<id>`. */
	id: "design" | "code" | "motion" | "consulting"
	bg: string
	fg: string
	/** Flottement desktop : durée, décalage, amplitude (px), inclinaison (deg). */
	float: { dur: string; delay: string; amp: string; tilt: string }
}

const { t } = useI18n()

const services: Service[] = [
	{
		id: "design",
		bg: "bg-lime",
		fg: "text-black",
		float: { dur: "7s", delay: "-1s", amp: "5px", tilt: "0.4deg" },
	},
	{
		id: "code",
		bg: "bg-violet",
		fg: "text-white",
		float: { dur: "9s", delay: "-4s", amp: "7px", tilt: "0.3deg" },
	},
	{
		id: "motion",
		bg: "bg-white",
		fg: "text-black",
		float: { dur: "6.5s", delay: "-2.5s", amp: "4px", tilt: "0.5deg" },
	},
	{
		id: "consulting",
		bg: "bg-black-light",
		fg: "text-white",
		float: { dur: "8s", delay: "-6s", amp: "6px", tilt: "0.35deg" },
	},
]

/** Variables CSS propres à chaque carte (index dans la pile + paramètres de flottement). */
const cardStyle = (service: Service, index: number) => ({
	"--i": `${index}`,
	"--dur": service.float.dur,
	"--delay": service.float.delay,
	"--float": service.float.amp,
	"--tilt": service.float.tilt,
})

/** Classes communes aux deux titres (position ajoutée dans le template). */
const TITLE =
	"absolute font-lineal-black text-[clamp(1.75rem,8vw,2.25rem)] leading-[0.9] font-normal tracking-[-0.03em] uppercase lg:text-[clamp(1.25rem,2.1vw,2.75rem)]"

/** Positions + miroirs des deux angles en pixels (haut droite, bas gauche). */
const CORNERS = [
	"top-(--pad) right-(--pad) -scale-x-100",
	"bottom-(--pad) left-(--pad) -scale-y-100",
]

/** Mini carrés [x, y, opacité] qui forment un angle en pixel art (grille 5×5). */
const PIXELS: [number, number, number][] = [
	[0, 0, 1],
	[1, 0, 1],
	[2, 0, 1],
	[3, 0, 0.7],
	[4, 0, 0.4],
	[0, 1, 1],
	[0, 2, 1],
	[0, 3, 0.7],
	[0, 4, 0.4],
	[1, 1, 0.7],
	[2, 2, 0.4],
]

/** Écart max des voisines (vw). À garder supérieur au chevauchement `--overlap` de la section. */
const PUSH = 5
/** Rotation max des voisines, en degrés. */
const ROTATE = 2
/** Montée de la carte sous le curseur, en % de sa hauteur. */
const LIFT = 4
/** Grossissement de la carte sous le curseur. */
const GROW = 0.06
/** Opacité max du voile sur les cartes éloignées. */
const DIM = 0.4
/** Zone d'influence du curseur, en fraction de l'écart entre deux cartes. */
const REACH = 0.85
/** Part du chemin parcourue à chaque frame (60 fps) : plus petit = plus d'inertie. */
const FOLLOW = 0.1

/* ---------- Pile mobile ---------- */

/** Décalage latéral (px) et inclinaison (deg) d'une carte qui arrive. */
const ENTER_X = 28
const ENTER_TILT = 6
/** Réduction d'échelle d'une carte qui arrive. */
const ENTER_SHRINK = 0.1
/** Réduction d'échelle par carte posée par-dessus. */
const STACK_STEP = 0.05
/** Inclinaison d'une carte recouverte (deg), effet « paquet posé à la main ». */
const STACK_TILT = 1.6
/** Opacité max du voile sur les cartes les plus enfouies. */
const STACK_DIM = 0.5
/** Ressort : raideur (réactivité) et amortissement (plus haut = plus de rebond). */
const STIFFNESS = 0.14
const DAMPING = 0.72
/** Avancée (0 → 1) à partir de laquelle le contenu apparaît, puis se replie. */
const LIVE_ON = 0.45
const LIVE_OFF = 0.25

const rootEl = ref<HTMLElement | null>(null)
const rowEl = ref<HTMLElement | null>(null)
const cards = ref<HTMLElement[]>([])

const { useGsapContext } = useGsap()

interface Pose {
	x: number
	y: number
	scale: number
	rotation: number
	dim: number
}

const rest = (): Pose => ({ x: 0, y: 0, scale: 1, rotation: 0, dim: 0 })

const settle = (from: number, to: number, k: number) => {
	const next = from + (to - from) * k
	return Math.abs(to - next) < 0.0005 ? to : next
}

interface Spring {
	value: number
	velocity: number
	target: number
}

const spring = (): Spring => ({ value: 0, velocity: 0, target: 0 })

const advance = (s: Spring, dt: number) => {
	s.velocity =
		(s.velocity + (s.target - s.value) * STIFFNESS * dt) * Math.pow(DAMPING, dt)
	s.value += s.velocity * dt

	if (Math.abs(s.target - s.value) > 0.001 || Math.abs(s.velocity) > 0.001) return true

	s.value = s.target
	s.velocity = 0
	return false
}

useGsapContext(({ gsap, ScrollTrigger }) => {
	const mm = gsap.matchMedia()

	mm.add(
		{
			hover: "(min-width: 1024px) and (hover: hover)",
			calm: "(prefers-reduced-motion: reduce)",
		},
		(context) => {
			const { hover, calm } = context.conditions ?? {}
			const row = rowEl.value
			const items = cards.value
			if (!hover || !row || items.length < 2) return

			const motion = calm ? 0 : 1
			const dims = items.map((el) => el.querySelector<HTMLElement>("[data-dim]"))

			const now = items.map(rest)
			const goal = items.map(rest)

			let rowLeft = 0
			let centers: number[] = []
			let reach = 1
			let running = false

			const measure = () => {
				rowLeft = row.getBoundingClientRect().left
				centers = items.map((el) => el.offsetLeft + el.offsetWidth / 2)
				const first = centers[0] ?? 0
				const last = centers[centers.length - 1] ?? 0
				reach = Math.max(((last - first) / (items.length - 1)) * REACH, 1)
			}

			const tick = () => {
				const k = 1 - Math.pow(1 - FOLLOW, gsap.ticker.deltaRatio())
				let moving = false

				items.forEach((el, i) => {
					const pose = now[i]
					const target = goal[i]
					if (!pose || !target) return

					pose.x = settle(pose.x, target.x, k)
					pose.y = settle(pose.y, target.y, k)
					pose.scale = settle(pose.scale, target.scale, k)
					pose.rotation = settle(pose.rotation, target.rotation, k)
					pose.dim = settle(pose.dim, target.dim, k)

					if (
						pose.x !== target.x ||
						pose.y !== target.y ||
						pose.scale !== target.scale ||
						pose.rotation !== target.rotation ||
						pose.dim !== target.dim
					) {
						moving = true
					}

					gsap.set(el, {
						x: pose.x,
						yPercent: pose.y,
						scale: pose.scale,
						rotation: pose.rotation,
					})
					const dim = dims[i]
					if (dim) gsap.set(dim, { opacity: pose.dim })
				})

				if (!moving) {
					gsap.ticker.remove(tick)
					running = false
				}
			}

			const wake = () => {
				if (running) return
				running = true
				gsap.ticker.add(tick)
			}

			const aim = (pointerX: number | null) => {
				const push = (PUSH * window.innerWidth) / 100

				goal.forEach((target, i) => {
					if (pointerX === null) {
						Object.assign(target, rest())
						return
					}
					const d = ((centers[i] ?? 0) - pointerX) / reach
					const side = Math.tanh(d)
					const near = Math.exp(-d * d)

					target.x = side * push * motion
					target.rotation = side * ROTATE * motion
					target.y = -LIFT * near * motion
					target.scale = 1 + GROW * near * motion
					target.dim = DIM * (1 - near)
				})
				wake()
			}

			const onEnter = () => measure()
			const onMove = (e: PointerEvent) => aim(e.clientX - rowLeft)
			const onLeave = () => aim(null)

			measure()
			const ro = new ResizeObserver(measure)
			ro.observe(row)
			row.addEventListener("pointerenter", onEnter)
			row.addEventListener("pointermove", onMove)
			row.addEventListener("pointerleave", onLeave)

			return () => {
				ro.disconnect()
				row.removeEventListener("pointerenter", onEnter)
				row.removeEventListener("pointermove", onMove)
				row.removeEventListener("pointerleave", onLeave)
				gsap.ticker.remove(tick)
				const targets = [...items, ...dims].filter((el) => el !== null)
				gsap.set(targets, { clearProps: "transform,opacity" })
			}
		}
	)

	mm.add(
		{
			stack: "(max-width: 1023.98px)",
			calm: "(prefers-reduced-motion: reduce)",
		},
		(context) => {
			const { stack, calm } = context.conditions ?? {}
			const row = rowEl.value
			const items = cards.value
			if (!stack || calm || !row || items.length < 2) return

			const dims = items.map((el) => el.querySelector<HTMLElement>("[data-dim]"))
			const enters = items.map(spring)
			const depths = items.map(spring)

			let flow: { top: number; stickyTop: number }[] = []
			let running = false

			const measure = () => {
				let y = 0
				flow = items.map((el) => {
					const style = getComputedStyle(el)
					const top = y + (Number.parseFloat(style.marginTop) || 0)
					y = top + el.offsetHeight + (Number.parseFloat(style.marginBottom) || 0)
					return { top, stickyTop: Number.parseFloat(style.top) || 0 }
				})
			}

			const aim = () => {
				const vh = window.innerHeight
				const rowTop = row.getBoundingClientRect().top
				let above = 0

				for (let i = items.length - 1; i >= 0; i--) {
					const el = items[i]
					const card = flow[i]
					const enter = enters[i]
					const depth = depths[i]
					if (!el || !card || !enter || !depth) continue

					const span = Math.max(vh - card.stickyTop, 1)
					const a = gsap.utils.clamp(0, 1, (vh - rowTop - card.top) / span)

					enter.target = a * a * (3 - 2 * a)
					depth.target = above
					above += enter.target

					if (a > LIVE_ON) el.toggleAttribute("data-live", true)
					else if (a < LIVE_OFF) el.toggleAttribute("data-live", false)
				}
			}

			const render = (i: number) => {
				const el = items[i]
				const enter = enters[i]?.value ?? 1
				const depth = depths[i]?.value ?? 0
				if (!el) return

				const side = i % 2 ? 1 : -1
				const away = 1 - enter
				const buried = gsap.utils.clamp(0, 1, depth)

				const x = side * ENTER_X * away
				const rotation = side * (ENTER_TILT * away - STACK_TILT * buried)
				const scale = 1 - ENTER_SHRINK * away - STACK_STEP * depth

				el.style.transform = `translate3d(${x}px, 0, 0) rotate(${rotation}deg) scale(${scale})`

				const dim = dims[i]
				if (dim)
					dim.style.opacity = `${STACK_DIM * (1 - Math.exp(-Math.max(depth, 0) * 1.2))}`
			}

			const frame = () => {
				aim()
				const dt = Math.min(gsap.ticker.deltaRatio(), 2)
				let moving = false

				items.forEach((_, i) => {
					const enter = enters[i]
					const depth = depths[i]
					if (!enter || !depth) return

					const entering = advance(enter, dt)
					const sinking = advance(depth, dt)
					if (entering || sinking) moving = true
					render(i)
				})

				if (!moving) {
					gsap.ticker.remove(frame)
					running = false
				}
			}

			const wake = () => {
				if (running) return
				running = true
				gsap.ticker.add(frame)
			}

			const refresh = () => {
				measure()
				wake()
			}

			row.toggleAttribute("data-stack", true)
			measure()
			aim()
			for (const s of [...enters, ...depths]) s.value = s.target
			items.forEach((_, i) => render(i))

			const ro = new ResizeObserver(refresh)
			ro.observe(row)

			const trigger = ScrollTrigger.create({
				trigger: row,
				start: "top bottom",
				end: "bottom top",
				onUpdate: wake,
				onToggle: wake,
				onRefresh: refresh,
			})

			return () => {
				trigger.kill()
				ro.disconnect()
				gsap.ticker.remove(frame)
				row.removeAttribute("data-stack")
				for (const el of items) {
					el.removeAttribute("data-live")
					el.style.removeProperty("transform")
				}
				for (const dim of dims) dim?.style.removeProperty("opacity")
			}
		}
	)

	return () => mm.revert()
}, rootEl)
</script>

<style>
@keyframes service-float {
	from {
		transform: translate3d(0, calc(var(--float) * -1), 0) rotate(calc(var(--tilt) * -1));
	}
	to {
		transform: translate3d(0, var(--float), 0) rotate(var(--tilt));
	}
}

[data-stack] [data-card] {
	will-change: transform;
}

[data-stack] [data-title],
[data-stack] [data-lead] {
	opacity: 0;
	transition:
		translate 0.3s ease,
		opacity 0.2s ease;
}

[data-stack] [data-title="top"] {
	translate: -2rem 0;
}

[data-stack] [data-title="bottom"] {
	translate: 2rem 0;
}

[data-stack] [data-lead] {
	translate: 0 1.5rem;
}

[data-stack] [data-card] rect {
	transform: scale(0);
	transform-box: fill-box;
	transform-origin: center;
	transition: transform 0.2s ease;
}

[data-stack] [data-card][data-live] [data-title],
[data-stack] [data-card][data-live] [data-lead] {
	opacity: 1;
	translate: 0 0;
	transition:
		translate 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) var(--wait, 0s),
		opacity 0.3s ease var(--wait, 0s);
}

[data-stack] [data-lead] {
	--wait: 0.08s;
}

[data-stack] [data-title="bottom"] {
	--wait: 0.14s;
}

[data-stack] [data-card][data-live] rect {
	transform: scale(1);
	transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) calc(var(--p) * 55ms);
}
</style>

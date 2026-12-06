<template>
	<section
		ref="rootEl"
		class="services section-p-xy relative overflow-clip text-white [--overlap:3vw] [--pad:1.5rem] [--stack-step:0.875rem] [--stack-top:7rem] lg:[--pad:clamp(1.25rem,2vw,2rem)]"
		aria-labelledby="services-title"
	>
		<span
			class="font-vg5000 box-fit bg-black-light text-lime mb-6 inline-flex w-fit items-center justify-center rounded-sm text-xs [--fit-x:1em] [--fit-y:0.6em] sm:text-sm"
			v-text-reveal="{ theme: 'white' }"
		>
			Services
		</span>
		<h2
			id="services-title"
			class="font-lineal-black text-[clamp(2.25rem,8.5vw,10rem)] leading-[0.82] font-normal tracking-[-0.035em] uppercase"
		>
			What I do
		</h2>
		<p
			v-text-reveal
			class="mt-6 max-w-[30ch] text-lg leading-snug text-white/60 md:text-xl lg:ml-auto"
		>
			Take one, or stack them.
		</p>

		<ul
			ref="rowEl"
			class="relative mx-auto mt-[8vh] flex max-w-136 flex-col lg:mt-[10vh] lg:max-w-none lg:flex-row lg:px-[4vw]"
			:style="{ '--last': `${services.length - 1}` }"
		>
			<li
				v-for="(service, index) in services"
				:key="service.title"
				ref="cards"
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
						/>
					</svg>

					<!-- Titre : haut gauche -->
					<h3 :class="[TITLE, 'top-(--pad) left-(--pad)']">
						{{ service.title }}
					</h3>

					<!-- Texte centré sur la carte entière -->
					<p
						class="max-w-[20ch] text-center text-lg leading-snug text-balance lg:text-[clamp(0.9375rem,1.15vw,1.25rem)]"
					>
						{{ service.lead }}
					</p>

					<!-- Titre : bas droite, retourné -->
					<h3
						:class="[TITLE, 'right-(--pad) bottom-(--pad) rotate-180']"
						aria-hidden="true"
					>
						{{ service.title }}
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
	title: string
	lead: string
	bg: string
	fg: string
	/** Flottement desktop : durée, décalage, amplitude (px), inclinaison (deg). */
	float: { dur: string; delay: string; amp: string; tilt: string }
}

const services: Service[] = [
	{
		title: "Design",
		lead: "Interfaces with a point of view. Every page designed, not just the homepage.",
		bg: "bg-lime",
		fg: "text-black",
		float: { dur: "7s", delay: "-1s", amp: "5px", tilt: "0.4deg" },
	},
	{
		title: "Code",
		lead: "Fast, accessible and built to last. Clean code your team will actually enjoy.",
		bg: "bg-violet",
		fg: "text-white",
		float: { dur: "9s", delay: "-4s", amp: "7px", tilt: "0.3deg" },
	},
	{
		title: "Motion",
		lead: "Scroll, hover and transitions that make the site feel alive. Subtle, unless you want loud.",
		bg: "bg-white",
		fg: "text-black",
		float: { dur: "6.5s", delay: "-2.5s", amp: "4px", tilt: "0.5deg" },
	},
	{
		title: "Consulting",
		lead: "A fresh pair of eyes on your project. Honest feedback, sharp ideas, a clear next move.",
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

/** Réduction d'échelle par carte posée par-dessus. */
const STACK_STEP = 0.045
/** Opacité max du voile sur les cartes les plus enfouies. */
const STACK_DIM = 0.5
/** Inertie du suivi du scroll (60 fps) : plus petit = plus de glisse. */
const STACK_FOLLOW = 0.16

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

const stickyTop = (el: HTMLElement) => Number.parseFloat(getComputedStyle(el).top) || 0

const settle = (from: number, to: number, k: number) => {
	const next = from + (to - from) * k
	return Math.abs(to - next) < 0.0005 ? to : next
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
			const now = items.map(() => ({ scale: 1, dim: 0 }))
			const goal = items.map(() => ({ scale: 1, dim: 0 }))

			let active = false
			let running = false

			const aim = () => {
				const vh = window.innerHeight
				const arrival = items.map((el, j) => {
					if (j === 0) return 0
					const span = Math.max(vh - stickyTop(el), 1)
					const a = gsap.utils.clamp(0, 1, (vh - el.getBoundingClientRect().top) / span)
					return a * a * (3 - 2 * a)
				})

				goal.forEach((target, i) => {
					let depth = 0
					for (let j = i + 1; j < items.length; j++) depth += arrival[j] ?? 0

					target.scale = 1 - STACK_STEP * depth
					target.dim = STACK_DIM * (1 - Math.exp(-depth * 1.2))
				})
			}

			const step = () => {
				const k = 1 - Math.pow(1 - STACK_FOLLOW, gsap.ticker.deltaRatio())
				let moving = false

				items.forEach((el, i) => {
					const pose = now[i]
					const target = goal[i]
					if (!pose || !target) return

					pose.scale = settle(pose.scale, target.scale, k)
					pose.dim = settle(pose.dim, target.dim, k)
					if (pose.scale !== target.scale || pose.dim !== target.dim) moving = true

					gsap.set(el, { scale: pose.scale })
					const dim = dims[i]
					if (dim) gsap.set(dim, { opacity: pose.dim })
				})

				return moving
			}

			const frame = () => {
				if (active) aim()
				if (!step() && !active) {
					gsap.ticker.remove(frame)
					running = false
				}
			}

			const wake = () => {
				if (running) return
				running = true
				gsap.ticker.add(frame)
			}

			const trigger = ScrollTrigger.create({
				trigger: row,
				start: "top bottom",
				end: "bottom top",
				onToggle: (self) => {
					active = self.isActive
					if (!active) aim()
					wake()
				},
			})

			if (trigger.isActive) {
				active = true
				wake()
			}

			return () => {
				trigger.kill()
				gsap.ticker.remove(frame)
				const targets = [...items, ...dims].filter((el) => el !== null)
				gsap.set(targets, { clearProps: "transform,opacity" })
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
</style>

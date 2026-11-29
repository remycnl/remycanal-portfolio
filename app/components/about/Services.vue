<template>
	<section
		ref="rootEl"
		class="services section-p-xy relative overflow-clip text-white"
		aria-labelledby="services-title"
	>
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
			class="service-list relative mx-auto mt-[8vh] flex max-w-136 flex-col lg:mt-[10vh] lg:max-w-none lg:flex-row lg:px-[4vw]"
			:style="{ '--last': `${services.length - 1}` }"
		>
			<li
				v-for="(service, index) in services"
				:key="service.title"
				ref="cards"
				class="service-card"
				:style="{ '--i': `${index}` }"
			>
				<article
					class="service-body relative flex min-h-[min(26rem,66svh)] flex-col justify-between gap-10 rounded-[1.75rem] lg:min-h-[clamp(24rem,28vw,34rem)] lg:gap-6"
					:class="[service.bg, service.fg]"
				>
					<div class="flex flex-col gap-5 lg:gap-[clamp(0.875rem,1.4vw,1.5rem)]">
						<!-- Un repère dessiné au trait, discret : il illustre le service sans le décorer. -->
						<svg
							class="w-12 lg:w-[clamp(2.5rem,3.2vw,3.5rem)]"
							:class="service.accent"
							viewBox="0 0 120 80"
							fill="none"
							stroke="currentColor"
							stroke-width="1.5"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							<template v-if="service.art === 'design'">
								<rect x="2" y="2" width="116" height="76" rx="10" />
								<rect x="12" y="12" width="44" height="30" rx="5" />
								<path d="M12 52h30M12 62h20" />
								<circle cx="88" cy="28" r="16" />
								<rect x="68" y="56" width="40" height="14" rx="7" />
							</template>
							<template v-else-if="service.art === 'code'">
								<path d="M40 18 14 40l26 22M80 18l26 22-26 22M69 10 51 70" />
							</template>
							<template v-else-if="service.art === 'motion'">
								<path d="M10 8v62h104" opacity=".4" />
								<path d="M10 70C50 70 40 10 110 10" />
								<path d="M10 70h40M110 10H40" stroke-dasharray="3 4" opacity=".5" />
								<circle
									class="service-dot"
									cx="0"
									cy="0"
									r="4.5"
									fill="currentColor"
									stroke="none"
								/>
							</template>
							<template v-else>
								<path d="M4 40C24 14 96 14 116 40 96 66 24 66 4 40Z" />
								<circle cx="60" cy="40" r="15" />
								<circle cx="60" cy="40" r="5" fill="currentColor" stroke="none" />
							</template>
						</svg>

						<h3
							class="font-lineal-black text-4xl leading-[0.9] font-normal tracking-[-0.03em] uppercase lg:text-[clamp(1.25rem,2.1vw,2.75rem)]"
						>
							{{ service.title }}
						</h3>
					</div>

					<div class="flex flex-col gap-6">
						<p
							class="text-lg leading-snug text-balance lg:text-[clamp(0.9375rem,1.15vw,1.25rem)]"
						>
							{{ service.lead }}
						</p>
						<div>
							<p class="text-xs opacity-60">You get</p>
							<ul
								class="mt-2.5 flex flex-col divide-y divide-current/15 border-y border-current/15 text-sm leading-snug lg:text-[clamp(0.75rem,0.88vw,0.9375rem)]"
							>
								<li v-for="item in service.gets" :key="item" class="py-2.5 lg:py-2">
									{{ item }}
								</li>
							</ul>
						</div>
					</div>

					<!-- Voile qui assombrit les cartes éloignées du curseur (desktop) ou recouvertes (mobile) -->
					<span
						data-dim
						class="pointer-events-none absolute inset-0 rounded-[inherit] bg-black opacity-0"
						aria-hidden="true"
					/>
				</article>
			</li>
			<!-- Espace vide dans la liste : la pile reste collée pendant qu'on le traverse, puis tout repart. -->
			<li class="service-hold" aria-hidden="true" />
		</ul>
	</section>
</template>

<script lang="ts" setup>
interface Service {
	title: string
	lead: string
	gets: string[]
	art: "design" | "code" | "motion" | "consulting"
	/** Classes Tailwind complètes (pour être détectées au build). */
	bg: string
	fg: string
	/** Couleur du repère dessiné, si elle doit différer du texte. */
	accent?: string
}

const services: Service[] = [
	{
		title: "Design",
		lead: "The whole site, not just the homepage.",
		gets: [
			"Figma files, desktop and mobile",
			"Type and color system",
			"A visual identity, if the project needs one",
		],
		art: "design",
		bg: "bg-lime",
		fg: "text-black",
	},
	{
		title: "Code",
		lead: "From design to a working website, using the right tools for the project.",
		gets: [
			"A site that matches the design",
			"Works on a phone and with a keyboard",
			"Clean code your team can pick up",
		],
		art: "code",
		bg: "bg-violet",
		fg: "text-white",
	},
	{
		title: "Motion",
		lead: "GSAP scroll, hover and page transitions. Subtle unless you ask.",
		gets: [
			"Motion direction before the code",
			"Smooth animations that work across devices",
			"Transitions that feel natural, not forced",
		],
		art: "motion",
		bg: "bg-white",
		fg: "text-black",
		accent: "text-violet",
	},
	{
		title: "Consulting",
		lead: "A second pair of eyes on your project.",
		gets: [
			"An honest take on your ideas",
			"Recommendations on design, tech and UX",
			"A clear direction for what comes next",
		],
		art: "consulting",
		bg: "bg-black-light",
		fg: "text-white",
		accent: "text-lime",
	},
]

/**
 * Desktop : les cartes réagissent en continu à la position du curseur, comme un dock.
 * Plus une carte est proche du curseur, plus elle monte et grossit ; les autres s'écartent
 * et pivotent légèrement vers l'extérieur, comme un éventail.
 */

/** Écart max des voisines (vw). À garder supérieur au chevauchement `--overlap` du CSS. */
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

/**
 * Mobile : les cartes s'empilent (sticky). Chaque carte qui arrive fait reculer toutes celles
 * qui sont dessous : elles rétrécissent un peu plus à chaque couche et s'assombrissent, ce qui
 * dessine une pile en gradins. Une fois la dernière carte posée, la pile reste visible un
 * instant (élément `.service-hold`) avant de repartir d'un bloc avec le scroll normal.
 */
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

/** Valeur calculée du `top` sticky d'une carte, en px. */
const stickyTop = (el: HTMLElement) => Number.parseFloat(getComputedStyle(el).top) || 0

/** Rapproche `from` de `to` d'une fraction `k`, et s'arrête net quand c'est imperceptible. */
const settle = (from: number, to: number, k: number) => {
	const next = from + (to - from) * k
	return Math.abs(to - next) < 0.0005 ? to : next
}

useGsapContext(({ gsap, ScrollTrigger }) => {
	const mm = gsap.matchMedia()

	// Desktop : effet dock piloté par le curseur.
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

			// En reduced motion, seul le voile change : aucune carte ne bouge.
			const motion = calm ? 0 : 1
			const dims = items.map((el) => el.querySelector<HTMLElement>("[data-dim]"))

			const now = items.map(rest)
			const goal = items.map(rest)

			let rowLeft = 0
			let centers: number[] = []
			let reach = 1
			let running = false

			// offsetLeft/offsetWidth ignorent les transforms : on mesure la position "au repos".
			const measure = () => {
				rowLeft = row.getBoundingClientRect().left
				centers = items.map((el) => el.offsetLeft + el.offsetWidth / 2)
				const first = centers[0] ?? 0
				const last = centers[centers.length - 1] ?? 0
				reach = Math.max(((last - first) / (items.length - 1)) * REACH, 1)
			}

			// Chaque frame, la pose actuelle rattrape la pose visée avec de l'inertie.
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
					// d < 0 : carte à gauche du curseur, d > 0 : à droite.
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

	// Mobile : pile sticky. Le sticky est en CSS et reste actif en reduced motion ;
	// seul le recul des cartes recouvertes est coupé.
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

			// Avancement (0 → 1) de l'arrivée de chaque carte dans la pile, lu sur sa position réelle :
			// 0 quand elle entre par le bas de l'écran, 1 quand elle est posée à son cran sticky.
			// Le transform-origin est en haut, donc le `top` mesuré ne bouge pas quand la carte rétrécit.
			const aim = () => {
				const vh = window.innerHeight
				const arrival = items.map((el, j) => {
					if (j === 0) return 0
					const span = Math.max(vh - stickyTop(el), 1)
					const a = gsap.utils.clamp(0, 1, (vh - el.getBoundingClientRect().top) / span)
					return a * a * (3 - 2 * a)
				})

				goal.forEach((target, i) => {
					// Profondeur : somme des arrivées de toutes les cartes posées par-dessus.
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

			// Tant que la pile est à l'écran, on lit la position des cartes à chaque frame :
			// c'est ce qui garde l'effet parfaitement calé sur le scroll (smooth scroll compris).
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
					// À la sortie, on vise une dernière fois la pose finale puis on laisse l'inertie finir.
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

<style scoped>
.services {
	--pad: 1.5rem;
	/* Mobile : cran sticky de la première carte (sous le haut d'écran) et pas entre deux cartes. */
	--stack-top: 7rem;
	--stack-step: 0.875rem;
	/* Desktop : chevauchement horizontal des cartes. */
	--overlap: 3vw;
}

/* Un sticky ne reste collé que tant que son parent a de la place en dessous de lui : ce vide
   (un padding ne compterait pas) garde la pile complète visible avant que tout reparte d'un bloc. */
.service-hold {
	height: 30svh;
}

/* Mobile : pile sticky, chaque carte se pose un cran plus bas que la précédente. */
.service-card {
	position: sticky;
	top: calc(var(--stack-top) + var(--i) * var(--stack-step));
	margin-top: 10svh;
	transform-origin: 50% 0%;
}

.service-card:first-child {
	margin-top: 0;
}

/* Quand la pile repart avec le scroll, un sticky est retenu par le bas de son parent, marge comprise.
   Sans marge, toutes les cartes se retrouveraient au même endroit et la dernière masquerait les autres.
   Cette marge dégressive (la dernière carte n'en a pas) garde les gradins de la pile intacts :
   toutes les cartes décollent au même moment, chacune avec son décalage. */
.service-card {
	margin-bottom: calc((var(--last) - var(--i)) * var(--stack-step));
}

.service-body {
	padding: var(--pad);
	/* L'ombre porte vers le haut : c'est elle qui sépare une carte de celle qu'elle recouvre. */
	box-shadow: 0 -1rem 2.5rem -1rem rgb(0 0 0 / 0.45);
}

/* Le point de la courbe de easing parcourt la courbe, avec le même easing qu'elle représente. */
.service-dot {
	opacity: 0;
}

@media (prefers-reduced-motion: no-preference) {
	@supports (offset-path: path("M0 0")) {
		.service-dot {
			opacity: 1;
			offset-path: path("M10 70C50 70 40 10 110 10");
			animation: service-dot 2.8s cubic-bezier(0.65, 0, 0.35, 1) infinite alternate;
		}
	}
}

@keyframes service-dot {
	from {
		offset-distance: 0%;
	}
	to {
		offset-distance: 100%;
	}
}

/* Desktop : une rangée de cartes qui se chevauchent, décalées en quinconce, qui flottent doucement. */
@media (min-width: 1024px) {
	.services {
		--pad: clamp(1.25rem, 2vw, 2rem);
	}

	.service-hold {
		display: none;
	}

	.service-card {
		position: relative;
		top: auto;
		display: flex;
		flex: 1 1 0;
		min-width: 0;
		margin-top: 0;
		margin-bottom: 0;
		margin-left: calc(var(--overlap) * -1);
		transform-origin: 50% 85%;
	}

	.service-card:first-child {
		margin-left: 0;
	}

	/* Quinconce par décalage visuel (et non par marge) : toutes les cartes gardent la même hauteur. */
	.service-card:nth-child(even) {
		top: 6vh;
	}

	/* Le padding compense la zone recouverte par la carte suivante : le contenu reste lisible. */
	.service-body {
		flex: 1 1 auto;
		min-width: 0;
		padding-right: calc(var(--pad) + var(--overlap));
		box-shadow: -1rem 0 2.5rem -1.25rem rgb(0 0 0 / 0.4);
	}

	.service-card:nth-child(1) {
		--dur: 7s;
		--delay: -1s;
		--float: 5px;
		--tilt: 0.4deg;
	}

	.service-card:nth-child(2) {
		--dur: 9s;
		--delay: -4s;
		--float: 7px;
		--tilt: 0.3deg;
	}

	.service-card:nth-child(3) {
		--dur: 6.5s;
		--delay: -2.5s;
		--float: 4px;
		--tilt: 0.5deg;
	}

	.service-card:nth-child(4) {
		--dur: 8s;
		--delay: -6s;
		--float: 6px;
		--tilt: 0.35deg;
	}
}

@media (min-width: 1024px) and (prefers-reduced-motion: no-preference) {
	.service-body {
		animation: service-float var(--dur) ease-in-out var(--delay) infinite alternate;
	}
}

@keyframes service-float {
	from {
		transform: translate3d(0, calc(var(--float) * -1), 0) rotate(calc(var(--tilt) * -1));
	}
	to {
		transform: translate3d(0, var(--float), 0) rotate(var(--tilt));
	}
}

@media (min-width: 1024px) and (hover: hover) and (prefers-reduced-motion: no-preference) {
	.service-card {
		will-change: transform;
	}
}
</style>

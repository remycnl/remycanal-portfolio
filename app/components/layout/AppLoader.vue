<template>
	<div
		ref="rootRef"
		class="loader fixed inset-0 z-9999 h-dvh"
		:class="theme === 'light' ? 'loader--light' : 'loader--dark'"
		role="status"
		:aria-label="t('loader.loading')"
	>
		<!-- `sheet` monte, `stage` compense : uniquement des `transform` -->
		<div ref="sheetRef" class="sheet absolute inset-0">
			<div class="window absolute inset-0 overflow-hidden">
				<div ref="stageRef" class="stage absolute inset-0" aria-hidden="true">
					<div
						v-for="(tread, i) in TREADS"
						:key="tread"
						class="step absolute"
						:data-up="i < risen || undefined"
						:style="{
							'--at': bootDelay(i),
							top: `${tread * 100}%`,
							bottom: `-${LIFT + 10}px`,
							left: `${i * COLUMN}%`,
							width: `calc(${COLUMN}% + 1px)`,
						}"
					/>

					<p
						v-for="(label, i) in labels"
						:key="label.column"
						class="info text-fit p-edge absolute font-sans tabular-nums"
						:class="label.layout"
						:data-up="label.column < risen || undefined"
						:style="{
							'--at': bootDelay(label.column),
							'--y': TREADS[label.column],
							left: label.time ? undefined : `${label.column * COLUMN}%`,
							width: label.time ? `${COLUMN}%` : undefined,
						}"
					>
						{{ label.text }}
						<span v-if="label.time" class="whitespace-nowrap">{{ label.time }}</span>
					</p>

					<div
						class="hint p-edge absolute top-0 right-0 flex flex-col gap-2 font-sans whitespace-nowrap"
						:data-done="risen === TREADS.length || undefined"
					>
						<span class="text-fit">{{ t("loader.loading") }}</span>
						<span class="track relative h-px overflow-hidden">
							<span class="bar absolute inset-0" />
						</span>
					</div>

					<div
						class="number p-edge font-lineal-bold absolute top-0 left-0 flex w-max items-start whitespace-nowrap tabular-nums"
					>
						<span class="value text-fit" />
						<span class="unit text-fit">%</span>
					</div>
				</div>
			</div>

			<!-- Bord arrondi, étiré puis aplati pendant la montée -->
			<div ref="tailRef" class="tail absolute left-0 w-full" aria-hidden="true">
				<svg class="block size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
					<path d="M0 0H100Q50 200 0 0Z" fill="currentColor" />
				</svg>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
interface Props {
	/** Thème actif du site, le loader s'affiche dans la palette inverse */
	theme?: "light" | "dark"
}

const { theme = "dark" } = defineProps<Props>()

/** Hauteur de chaque marche (part de l'écran depuis le haut) */
const TREADS = [0.28, 0.42, 0.56, 0.7, 0.84] as const
/** Progression qui déclenche chaque marche */
const STEPS = [0.04, 0.16, 0.3, 0.46, 0.65] as const
const COLUMN = 100 / TREADS.length
const LAST = TREADS.length - 1
/** Durées de la disparition (ms) */
const FILL_DURATION = 500
const LIFT_DURATION = 1050
const LIFT_DELAY = 250
const TEXT_FADE_DURATION = 250
/** Nombre d’étapes précalculées de la montée */
const FRAMES = 60
const LIFT = 120
const COLUMN_FIT = "max-w-[20cqw] text-balance"

/** Instant où le démarrage CSS atteint le palier : inverse de la courbe `boot` */
const bootDelay = (i: number) => `${(-2.5 * Math.log(1 - STEPS[i]! / 0.917)).toFixed(2)}s`

const { t } = useI18n()
const { bind } = useLoadingProgress()
const { isComplete, isRevealing, isRevealed } = useLoadingState()
const time = useParisClock()

const labels = computed(() => [
	{ column: 0, text: "Rémy Canal", layout: COLUMN_FIT, time: undefined },
	{ column: 1, text: t("loader.role"), layout: COLUMN_FIT, time: undefined },
	{
		column: 2,
		text: t("loader.freelance"),
		layout: "[writing-mode:vertical-rl]",
		time: undefined,
	},
	{
		column: LAST,
		text: t("loader.frenchTime"),
		time: time.value,
		layout: "right-0 text-right text-balance",
	},
])

const rootRef = useTemplateRef<HTMLElement>("rootRef")
const sheetRef = useTemplateRef<HTMLElement>("sheetRef")
const stageRef = useTemplateRef<HTMLElement>("stageRef")
const tailRef = useTemplateRef<HTMLElement>("tailRef")

/** Nombre de marches montées */
const risen = ref(0)

const animations: Animation[] = []
let revealTimer: ReturnType<typeof setTimeout> | undefined
let unbind: (() => void) | undefined

const onProgress = (value: number) => {
	// Ne redescend jamais
	while (risen.value < STEPS.length && value >= STEPS[risen.value]!) risen.value++
}

const finish = () => {
	isRevealing.value = true
	isRevealed.value = true
}

/** Accélération puis freinage en douceur */
const ease = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (2 - 2 * t) ** 4 / 2)

const play = (el: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions) => {
	const animation = el.animate(keyframes, { fill: "both", ...options })
	animations.push(animation)
	return animation
}

/** Disparition : les textes s'effacent, les marches remplissent l'écran, le rideau se lève */
const reveal = () => {
	const root = rootRef.value
	const sheet = sheetRef.value
	const stage = stageRef.value
	const tail = tailRef.value
	if (!root || !sheet || !stage || !tail || animations.length) return

	root.style.pointerEvents = "none"

	// `finished` est rejetée si l'animation est annulée au démontage
	const end = (animation: Animation) => animation.finished.then(finish, () => {})

	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
		isRevealing.value = true
		end(play(root, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }))
		return
	}

	// Les entrées du site démarrent quand le rideau commence à se voir
	revealTimer = setTimeout(() => (isRevealing.value = true), LIFT_DELAY + 250)

	const height = root.clientHeight

	root.querySelectorAll<HTMLElement>(".step").forEach((step, i) => {
		// Repart de la position actuelle, même si la marche monte encore
		const from = getComputedStyle(step).transform
		const full = (step.offsetTop + step.offsetHeight) / step.offsetHeight
		step.style.transition = "none"
		play(step, [{ transform: from }, { transform: `scaleY(${full})` }], {
			duration: FILL_DURATION,
			delay: i * 40,
			easing: "cubic-bezier(0.65, 0, 0.35, 1)",
		})
	})

	// Les textes partent avant la montée, sinon le bord du rideau les couperait
	root.querySelectorAll<HTMLElement>(".info, .hint, .number").forEach((node) => {
		const { opacity } = getComputedStyle(node)
		node.style.transition = "none"
		play(node, [{ opacity }, { opacity: 0 }], { duration: TEXT_FADE_DURATION })
	})

	const path = Array.from({ length: FRAMES + 1 }, (_, i) => ease(i / FRAMES))
	const timing = { duration: LIFT_DURATION, delay: LIFT_DELAY }
	const move = (y: number) => ({ transform: `translate3d(0, ${y}px, 0)` })

	play(
		sheet,
		path.map((p) => move(-height * p)),
		timing
	)
	play(
		stage,
		path.map((p) => move((height - LIFT) * p)),
		timing
	)
	end(
		play(
			tail,
			path.map((p) => ({ transform: `scaleY(${Math.sin(Math.PI * p)})` })),
			timing
		)
	)
}

watch(isComplete, (done) => done && reveal())

onMounted(() => {
	const root = rootRef.value
	if (!root || isRevealed.value) return

	// Fige l'état du démarrage CSS pour passer la main au JS sans saut
	const nodes = Array.from(root.querySelectorAll<HTMLElement>(".step, .info"))
	const states = nodes.map((node) => {
		const { transform, opacity } = getComputedStyle(node)
		return { transform, opacity }
	})
	nodes.forEach((node, i) => Object.assign(node.style, states[i]))

	unbind = bind(root, onProgress)
	root.dataset.live = ""

	nextTick(() => {
		void root.offsetHeight // applique l'état figé avant de relancer les transitions
		nodes.forEach((node) => Object.assign(node.style, { transform: "", opacity: "" }))
		if (isComplete.value) reveal()
	})
})

onUnmounted(() => {
	unbind?.()
	clearTimeout(revealTimer)
	animations.forEach((animation) => animation.cancel())
})
</script>

<style scoped>
@property --p {
	syntax: "<number>";
	inherits: true;
	initial-value: 0;
}
@property --percent {
	syntax: "<integer>";
	inherits: true;
	initial-value: 0;
}

.loader {
	--ease-out: cubic-bezier(0.22, 1, 0.36, 1);
}
.loader--dark {
	--bg: var(--color-white);
	--ink: var(--color-black);
}
.loader--light {
	--bg: var(--color-black);
	--ink: var(--color-white);
}
.window,
.stage {
	background: var(--bg);
}
.tail {
	top: calc(100% - 1px);
	height: 18%;
	color: var(--ink);
	transform: scaleY(0);
	transform-origin: top;
}
.stage {
	container-type: size;
	isolation: isolate;
}

/* Marches : uniquement `transform`, fluide même quand le navigateur est occupé */
.step {
	background: var(--ink);
	transform: scaleY(0);
	transform-origin: bottom;
	transition: transform 0.7s var(--ease-out);
}
.step[data-up] {
	transform: none;
}

/* Un seul texte, qui s'inverse tout seul au passage des marches */
.info,
.hint,
.number {
	color: #fff;
	mix-blend-mode: difference;
}
.info,
.hint {
	font-size: clamp(0.6875rem, 1.1vw, 1rem);
}

.info {
	--leading-fit: 1.3;
	top: calc(var(--y) * 100%);
	translate: 0 min(0px, (1 - var(--y)) * 100cqh - 100%);
	overflow-wrap: break-word;
	hyphens: auto;
	opacity: 0;
	transform: translateY(0.5rem);
	transition:
		opacity 0.45s 0.12s var(--ease-out),
		transform 0.45s 0.12s var(--ease-out);
}
.info[data-up] {
	opacity: 1;
	transform: none;
}

.hint {
	transition: opacity 0.3s;
}
.hint[data-done] {
	opacity: 0;
}
.track {
	background: color-mix(in srgb, currentColor 25%, transparent);
}
.bar {
	background: currentColor;
	animation: sweep 1.2s cubic-bezier(0.65, 0, 0.35, 1) infinite;
}

.number {
	/* De la 1re marche (0 %) à la dernière (100 %) */
	translate: calc(var(--p) * (100cqw - 100%))
		max(0px, (0.28 + var(--p) * 0.56) * 100cqh - 100%);
	font-size: clamp(3.5rem, min(22cqw, 24cqh), 18rem);
	font-family: "Lineal Digits", "Lineal", sans-serif;
	letter-spacing: -0.05em;
	will-change: translate;
}
.value {
	counter-reset: percent var(--percent);
}
.value::after {
	content: counter(percent);
}
.unit {
	margin-left: 0.2em;
	font-size: 0.22em;
	letter-spacing: 0;
}

/* Avant l'hydratation : même courbe et mêmes paliers que le JS. Secours sans JS à 12 s */
.loader:not([data-live]) {
	/* Repli pour les navigateurs sans linear() */
	animation:
		boot 10s ease-out forwards,
		failsafe 0s linear 12s forwards;
	animation:
		boot 10s linear(0, 0.336, 0.561, 0.712, 0.813, 0.881, 0.926, 0.957, 0.977, 0.991, 1)
			forwards,
		failsafe 0s linear 12s forwards;
}
.loader:not([data-live]) .step {
	animation: rise 0.7s var(--ease-out) var(--at) both;
}
.loader:not([data-live]) .info {
	animation: appear 0.45s var(--ease-out) calc(var(--at) + 0.12s) both;
}

@keyframes boot {
	to {
		--p: 0.9;
		--percent: 90;
	}
}
@keyframes rise {
	from {
		transform: scaleY(0);
	}
	to {
		transform: none;
	}
}
@keyframes appear {
	from {
		opacity: 0;
		transform: translateY(0.5rem);
	}
	to {
		opacity: 1;
		transform: none;
	}
}
@keyframes sweep {
	from {
		transform: translateX(-100%);
	}
	to {
		transform: translateX(100%);
	}
}
@keyframes failsafe {
	to {
		visibility: hidden;
	}
}

@media (max-width: 639px) {
	.info,
	.hint,
	.number {
		padding-inline: 0.625rem;
	}
}
@media (max-width: 399px) {
	.info,
	.hint {
		font-size: 0.625rem;
	}
}
@media (prefers-reduced-motion: reduce) {
	.step,
	.info {
		transition: none;
	}
	.bar {
		animation: none;
	}
	.number {
		--p: 0;
	}
	.loader:not([data-live]) .step,
	.loader:not([data-live]) .info {
		animation-duration: 0s;
	}
}
</style>

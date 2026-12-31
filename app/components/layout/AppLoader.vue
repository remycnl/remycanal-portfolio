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
						:data-step="i"
						:style="{
							'--at': bootDelay(i),
							top: `${tread * 100}%`,
							bottom: `-${LIFT + 10}px`,
							left: `${i * COLUMN}%`,
							width: `calc(${COLUMN}% + 1px)`,
						}"
					/>

					<p
						v-for="label in labels"
						:key="label.column"
						class="info text-fit p-edge absolute font-sans tabular-nums"
						:class="label.layout"
						:data-step="label.column"
						:style="{
							'--at': bootDelay(label.column),
							'--y': TREADS[label.column],
							left: `${label.column * COLUMN}%`,
								}"
					>
						{{ label.text }}
				</p>

				<!-- « France » tient la place tant que l'heure réelle n'est pas là -->
				<div
					class="info moment p-edge absolute right-0 flex flex-col items-end gap-1.5 text-right font-sans"
					:data-step="LAST"
					:style="{ '--at': bootDelay(LAST), '--y': TREADS[LAST], width: `${COLUMN}%` }"
				>
					<span class="caption text-fit text-balance" :data-ready="clock ? '' : undefined">
						{{ t("loader.frenchTime") }}
					</span>
					<span v-if="clock" class="clock text-fit whitespace-nowrap tabular-nums">
						{{ clock.hours }}<span class="colon">:</span>{{ clock.minutes }}
						<small v-if="clock.suffix">{{ clock.suffix }}</small>
					</span>
					<span v-else class="country text-fit">France</span>
				</div>

					<div
						class="hint p-edge absolute top-0 right-0 flex flex-col gap-2 font-sans whitespace-nowrap"
						:data-done="isFull || undefined"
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
const LIFT_DURATION = 1150
const LIFT_DELAY = 250
const TEXT_FADE_DURATION = 250
/** Retard d’un texte sur sa marche, identique dans le CSS (ms) */
const TEXT_LAG = 120
/** Nombre d’étapes précalculées de la montée */
const FRAMES = 60
/** Filet de sécurité : passé ce délai, le site s’affiche quoi qu’il arrive (ms) */
const WATCHDOG_MS = 8000
const LIFT = 120
const COLUMN_FIT = "max-w-[20cqw] text-balance"

/** Instant où le démarrage CSS atteint le palier : inverse de la courbe `boot` */
const bootDelay = (i: number) => `${(-2.5 * Math.log(1 - STEPS[i]! / 0.917)).toFixed(2)}s`

const { t } = useI18n()
const { bind } = useLoadingProgress()
const { isComplete, isRevealing, isRevealed } = useLoadingState()
const time = useParisClock()

const labels = computed(() => [
	{ column: 0, text: "Rémy Canal", layout: COLUMN_FIT },
	{ column: 1, text: t("loader.role"), layout: COLUMN_FIT },
	{ column: 2, text: t("loader.freelance"), layout: "[writing-mode:vertical-rl]" },
])

const isMounted = ref(false)

/** Heure affichée seulement quand le navigateur l'a réellement : jamais celle du rendu serveur */
const clock = computed(() => {
	if (!isMounted.value) return
	const match = String(time.value ?? "").match(/(\d{1,2})\s*[:h]\s*(\d{2})(?::\d{2})?\s*([ap]\.?m\.?)?/i)
	if (!match) return
	const [, hours = "", minutes = "", suffix] = match
	return { hours: hours.padStart(2, "0"), minutes, suffix }
})

const rootRef = useTemplateRef<HTMLElement>("rootRef")
const sheetRef = useTemplateRef<HTMLElement>("sheetRef")
const stageRef = useTemplateRef<HTMLElement>("stageRef")
const tailRef = useTemplateRef<HTMLElement>("tailRef")

/** Nombre de marches montées */
let risen = 0
/** Le pourcentage a atteint 100 % */
const isFull = ref(false)

const animations: Animation[] = []
let revealTimer: ReturnType<typeof setTimeout> | undefined
let watchdog: ReturnType<typeof setTimeout> | undefined
let unbind: (() => void) | undefined

/**
 * Avance une apparition quand le chargement est en avance sur l'horaire CSS.
 * Le temps de l'animation ne fait qu'avancer : rien ne peut repartir en arrière.
 */
const startNow = (node: HTMLElement) => {
	const [animation] = node.getAnimations()
	if (!animation) return
	const lead = node.classList.contains("info") ? TEXT_LAG : 0
	const target = Number(animation.effect?.getTiming().delay ?? 0) - lead
	// Temps réel : `currentTime` prend du retard quand le navigateur est occupé
	const elapsed = animation.startTime === null ? 0 : performance.now() - Number(animation.startTime)
	if (elapsed < target) animation.currentTime = target
}

const onProgress = (value: number) => {
	if (value >= 1) isFull.value = true
	while (risen < STEPS.length && value >= STEPS[risen]!) {
		rootRef.value
			?.querySelectorAll<HTMLElement>(`[data-step="${risen}"]`)
			.forEach(startNow)
		risen++
	}
}

const finish = () => {
	clearTimeout(watchdog)
	unbind?.()
	// Plus rien à peindre, même si le parent garde le composant
	if (rootRef.value) rootRef.value.style.visibility = "hidden"
	isRevealing.value = true
	isRevealed.value = true
}

/** Accélération puis freinage en douceur */
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)

const play = (el: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions) => {
	const animation = el.animate(keyframes, { fill: "both", ...options })
	animations.push(animation)
	return animation
}

/** Disparition : les textes s'effacent, les marches remplissent l'écran, le rideau se lève */
const playReveal = () => {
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
		const full = (step.offsetTop + step.offsetHeight) / step.offsetHeight
		// Sans image de départ : part de la position réelle, sans figer ni reculer
		play(step, [{ transform: `scaleY(${full})` }], {
			duration: FILL_DURATION,
			delay: i * 40,
			easing: "cubic-bezier(0.65, 0, 0.35, 1)",
		})
	})

	// Les textes partent avant la montée, sinon le bord du rideau les couperait
	root.querySelectorAll<HTMLElement>(".info, .hint, .number").forEach((node) => {
		node.style.transition = "none"
		play(node, [{ opacity: 0 }], { duration: TEXT_FADE_DURATION })
	})

	const path = Array.from({ length: FRAMES + 1 }, (_, i) => ease(i / FRAMES))
	const timing = { duration: LIFT_DURATION, delay: LIFT_DELAY }
	const move = (y: number) => ({ transform: `translate3d(0, ${y}px, 0)` })

	play(sheet, path.map((p) => move(-height * p)), timing)
	play(stage, path.map((p) => move((height - LIFT) * p)), timing)
	end(
		play(
			tail,
			path.map((p) => ({ transform: `scaleY(${Math.sin(Math.PI * p)})` })),
			timing
		)
	)
}

const reveal = () => {
	if (isRevealed.value) return
	try {
		playReveal()
	} catch (error) {
		console.error("[loader] disparition impossible", error)
		finish()
	}
}

/** Onglet masqué : les animations sont en pause, on attend qu'il revienne */
const armWatchdog = () => {
	watchdog = setTimeout(() => {
		if (document.hidden) return armWatchdog()
		console.warn("[loader] filet de sécurité déclenché")
		finish()
		isComplete.value = true
	}, WATCHDOG_MS)
}

watch(isComplete, (done) => done && reveal())

onMounted(() => {
	isMounted.value = true
	const root = rootRef.value
	if (!root || isRevealed.value) return

	armWatchdog()
	unbind = bind(root, onProgress)
	if (isComplete.value) reveal()
})

onUnmounted(() => {
	unbind?.()
	clearTimeout(revealTimer)
	clearTimeout(watchdog)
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
	/* Léger rebond, pour une montée plus vivante */
	--spring: cubic-bezier(0.34, 1.25, 0.64, 1);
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
	/* Courbe proportionnée : moins creusée sur un écran étroit */
	height: min(18%, 14vw);
	color: var(--ink);
	transform: scaleY(0);
	transform-origin: top;
}
.sheet,
.stage {
	will-change: transform;
}
.stage {
	container-type: size;
	isolation: isolate;
}

/* Marches : uniquement `transform`, fluide même quand le navigateur est occupé */
.step {
	background: var(--ink);
	transform-origin: bottom;
	animation: rise 0.7s var(--spring) var(--at) both;
	will-change: transform;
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
	animation: appear 0.45s var(--ease-out) calc(var(--at) + 0.12s) both;
}

.caption {
	opacity: 0;
	transition: opacity 0.4s var(--ease-out);
}
.caption[data-ready],
.country {
	opacity: 0.65;
}
.clock {
	font-family: "Lineal Digits", "Lineal", sans-serif;
	font-size: clamp(1.125rem, 2.4vw, 2.25rem);
	line-height: 1;
	letter-spacing: -0.02em;
	animation: appear 0.4s var(--ease-out) both;
}
.clock small {
	margin-left: 0.25em;
	font-size: 0.5em;
}
/* Les deux-points battent doucement : l'heure est bien vivante */
.colon {
	display: inline-block;
	padding-inline: 0.04em;
	animation: blink 2s ease-in-out infinite;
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

/* Avant l'hydratation : même courbe que le JS. Secours sans JS à 12 s */
.loader {
	/* Repli pour les navigateurs sans linear() */
	animation:
		boot 10s ease-out forwards,
		failsafe 0s linear 12s forwards;
	animation:
		boot 10s linear(0, 0.336, 0.561, 0.712, 0.813, 0.881, 0.926, 0.957, 0.977, 0.991, 1) forwards,
		failsafe 0s linear 12s forwards;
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
@keyframes blink {
	50% {
		opacity: 0.2;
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
/* Colonnes étroites : moins de marge pour que les mots ne soient pas coupés */
@media (max-width: 399px) {
	.info,
	.hint {
		font-size: 0.625rem;
		padding-inline: 0.25rem;
	}
}
@media (max-width: 349px) {
	.info,
	.hint {
		font-size: 0.5625rem;
	}
}
/* Écran bas (téléphone en paysage) : le bloc heure reste dans sa marche */
@media (max-height: 500px) {
	.moment {
		gap: 0.25rem;
		padding-block: 0.5rem;
	}
}
@media (prefers-reduced-motion: reduce) {
	.bar,
	.colon,
	.clock {
		animation: none;
	}
	.number {
		--p: 0;
	}
	.step,
	.info {
		animation-duration: 0s;
	}
}
</style>
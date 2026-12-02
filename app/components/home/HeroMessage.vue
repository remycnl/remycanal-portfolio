<script setup lang="ts">
/**
 * HeroMessage : pastille d'annonce qui "pop" sur le hero, puis s'efface au scroll.
 *
 * Attend dans l'ordre : polices prêtes + loader (rideau) → fin de la transition de page → `delay`.
 * Une temporisation de sécurité garantit que le message apparaît même si un signal ne vient jamais.
 *
 * À placer dans le hero (le parent direct doit être en `position: relative`).
 *
 * Deux couches d'animation séparées pour ne jamais se marcher dessus :
 *  - `root`  → disparition au scroll (scrub, réversible)
 *  - `pill`  → intro (pop + mots masqués + icône)
 */
const props = withDefaults(
	defineProps<{
		message: string
		/** Pause supplémentaire (s) une fois la page prête, avant l'apparition. */
		delay?: number
		/** Distance de scroll (px) au bout de laquelle le message a totalement disparu. */
		hideDistance?: number
		/** Chemin de l'image affichée à gauche du message (ex : /logo/R-lime.svg). Optionnel. */
		icon?: string
	}>(),
	{ delay: 0.2, hideDistance: 100 }
)

/** Filet de sécurité : le message s'affiche quoi qu'il arrive passé ce délai. */
const SAFETY_TIMEOUT_MS = 6000

const { gsap, SplitText } = useGsap()
const fontsReady = useFontsReady()

const root = ref<HTMLElement | null>(null)
const pill = ref<HTMLElement | null>(null)
const iconEl = ref<HTMLElement | null>(null)
const label = ref<HTMLElement | null>(null)

let ctx: ReturnType<typeof gsap.context> | undefined
let idle: ReturnType<typeof gsap.to> | undefined
let disposed = false

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

async function whenPageIsReady() {
	await Promise.race([
		(async () => {
			await Promise.all([waitForFontsReady(fontsReady), waitForAppReady()])
			await waitForPageTransition()
		})(),
		sleep(SAFETY_TIMEOUT_MS),
	])
	await sleep(props.delay * 1000)
}

function playIntro(reduced: boolean) {
	if (!pill.value || !label.value) return

	// Mouvement réduit : simple fondu, pas de split ni d'animation continue
	if (reduced) {
		gsap.to(pill.value, { autoAlpha: 1, duration: 0.4, ease: "power1.out" })
		return
	}

	const split = SplitText.create(label.value, {
		type: "words",
		mask: "words", // GSAP ≥ 3.13
	})

	const tl = gsap.timeline({
		paused: true,
		defaults: { ease: "expo.out" },
		onComplete: () => {
			// DOM propre une fois l'intro terminée + respiration discrète de l'icône
			split.revert()
			if (!iconEl.value) return
			idle = gsap.to(iconEl.value, {
				scale: 1.08,
				duration: 1.6,
				ease: "sine.inOut",
				yoyo: true,
				repeat: -1,
			})
		},
	})

	tl.fromTo(
		pill.value,
		{ autoAlpha: 0, y: 24, scale: 0.9 },
		{ autoAlpha: 1, y: 0, scale: 1, duration: 1 }
	)
	if (iconEl.value) {
		tl.from(iconEl.value, { scale: 0, rotation: -30, duration: 0.9, ease: "back.out(2.4)" }, 0.1)
	}
	tl.from(split.words, { yPercent: 110, duration: 0.8, stagger: 0.05 }, 0.2)

	// Page rechargée déjà scrollée : on saute l'intro, le message reviendra proprement en haut de page
	if (window.scrollY > props.hideDistance) tl.progress(1)
	else tl.play()
}

onMounted(() => {
	const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

	ctx = gsap.context(() => {
		// Disparition au scroll : fluide (scrub lissé) et réversible
		gsap.to(root.value, {
			autoAlpha: 0,
			y: reduced ? 0 : -14,
			scale: reduced ? 1 : 0.97,
			ease: "none",
			scrollTrigger: {
				start: 0,
				end: props.hideDistance,
				scrub: 0.35,
				// Inutile de faire respirer l'icône quand tout est invisible
				onUpdate: (self) => idle?.paused(self.progress > 0.98),
			},
		})
	}, root.value ?? undefined)

	// Le travail asynchrone passe par ctx.add pour que tout soit nettoyé au démontage
	whenPageIsReady().then(() => {
		if (disposed) return
		ctx?.add(() => playIntro(reduced))
	})
})

onBeforeUnmount(() => {
	disposed = true
	idle?.kill()
	ctx?.revert()
})
</script>

<template>
	<div ref="root" class="hero-message">
		<p ref="pill" class="hero-message__pill" :class="{ 'hero-message__pill--icon': icon }" role="status">
			<span v-if="icon" ref="iconEl" class="hero-message__icon" aria-hidden="true">
				<img :src="icon" alt="" width="20" height="20" decoding="async" />
			</span>
			<span ref="label" class="hero-message__label">{{ message }}</span>
		</p>
	</div>
</template>

<style scoped>
.hero-message {
	--_fg: var(--hero-message-fg, #12131a);
	--_bg: var(--hero-message-bg, rgb(255 255 255 / 0.78));

	position: absolute;
	inset-inline: 0;
	bottom: var(--hero-message-bottom, clamp(1.25rem, 4vh, 2.5rem));
	z-index: 5;
	display: flex;
	justify-content: center;
	padding-inline: 1rem;
	/* ne bloque jamais les CTA du hero */
	pointer-events: none;
}

.hero-message__pill {
	/* masqué dès le SSR : pas de flash avant l'intro (GSAP prend le relais via autoAlpha) */
	visibility: hidden;
	opacity: 0;

	display: inline-flex;
	align-items: center;
	gap: 0.7rem;
	max-width: min(100%, 34rem);
	margin: 0;
	padding: 0.7rem 1.15rem;
	border-radius: 999px;
	color: var(--_fg);
	background: var(--_bg);
	-webkit-backdrop-filter: blur(14px) saturate(1.4);
	backdrop-filter: blur(14px) saturate(1.4);
	box-shadow:
		0 0 0 1px rgb(18 19 26 / 0.06),
		0 10px 30px -10px rgb(18 19 26 / 0.22);
	font-size: 0.9375rem;
	font-weight: 500;
	letter-spacing: -0.01em;
	line-height: 1.3;
}

.hero-message__pill--icon {
	padding: 0.4rem 1.15rem 0.4rem 0.4rem;
}

.hero-message__icon {
	flex: none;
	display: grid;
	place-items: center;
	width: 2.25rem;
	height: 2.25rem;
	/* l'image occupe tout son espace : le padding crée l'air autour du logo */
	padding: 0.55rem;
	border-radius: 50%;
	background: var(--hero-message-icon-bg, #12131a);
	box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.08);
}

.hero-message__icon img {
	display: block;
	width: 100%;
	height: 100%;
	object-fit: contain;
}

.hero-message__label {
	/* évite que les descendantes soient coupées par le masque des mots */
	padding-block: 0.1em;
}
</style>
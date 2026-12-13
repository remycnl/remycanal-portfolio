<script setup lang="ts">
import { horizontalLoop } from "@/utils/gsap/horizontalLoop"

defineOptions({ inheritAttrs: false })

const DESKTOP_MIN = 1024
const TILT_OVERSCAN_VW = 5
const ACCENT_SPACE = "0.3em"

function nextFrames(count = 2) {
	return new Promise<void>((resolve) => {
		const step = () => (count-- <= 0 ? resolve() : requestAnimationFrame(step))
		step()
	})
}

function withTimeout<T>(promise: Promise<T>, ms: number) {
	return Promise.race([promise, new Promise<void>((resolve) => setTimeout(resolve, ms))])
}

function waitForImages(root: HTMLElement) {
	return Promise.all(
		Array.from(root.querySelectorAll("img")).map((img) =>
			img.complete ? Promise.resolve() : img.decode().catch(() => undefined)
		)
	)
}

interface Logo {
	src: string
	alt: string
}

interface Props {
	/** Texte à répéter. Ignoré si `logos` est fourni. */
	text?: string
	/** Logos à répéter : chaque répétition affiche tous les logos à la suite. */
	logos?: Logo[]
	itemClass?: string
	/** Classes appliquées à chaque logo (hauteur, filtre…). */
	logoClass?: string
	/** Espace entre deux répétitions, et entre les logos d'un même groupe. */
	gap?: string
	/** Nombre de répétitions. `desktop` (≥ 1024px) retombe sur `mobile` s'il est omis. */
	repeatCount?: number | { mobile: number; desktop?: number }
	baseSpeed?: number
	defaultDirection?: "right" | "left"
	bg?: string
	/** Inclinaison de la bande en degrés. Négatif : elle monte vers la droite ; positif : elle descend. */
	rotate?: number
	/**
	 * Trims each item to cap height and baseline so the spacing above and below the text is exactly `fitPadding`.
	 * Si le texte porte des accents, l'espace du haut est d'au moins `ACCENT_SPACE`.
	 */
	fit?: boolean
	/** Vertical padding applied on each side of a `fit` item. Use `em` so it scales with the font size. */
	fitPadding?: string
}

const props = withDefaults(defineProps<Props>(), {
	itemClass: "uppercase font-lineal-heavy text-[6vw] pr-[3vw]",
	logoClass: "h-10 w-auto",
	gap: "3vw",
	repeatCount: 12,
	baseSpeed: 0.4,
	defaultDirection: "left",
	rotate: 0,
	fit: false,
	fitPadding: "0.2em",
})

const wrapperEl = shallowRef<HTMLElement | null>(null)
const railEl = shallowRef<HTMLElement | null>(null)

const fontsReady = useFontsReady()
const nuxtApp = useNuxtApp()

const hasLogos = computed(() => !!props.logos?.length)
const label = computed(() =>
	hasLogos.value ? props.logos!.map((logo) => logo.alt).join(", ") : props.text
)
const hasAccent = computed(
	() => !hasLogos.value && /[\u0300-\u030C]/.test(props.text?.normalize("NFD") ?? "")
)

const bandStyle = computed(() => {
	if (!props.rotate) return { background: props.bg }
	return {
		background: props.bg,
		width: `calc(100% + ${TILT_OVERSCAN_VW * 2}vw)`,
		marginInline: `-${TILT_OVERSCAN_VW}vw`,
		transform: `rotate(${props.rotate}deg)`,
	}
})

const stageStyle = computed(() => {
	if (!props.rotate) return undefined
	const sin = Math.abs(Math.sin((props.rotate * Math.PI) / 180))
	return { paddingBlock: `${((50 + TILT_OVERSCAN_VW) * sin).toFixed(2)}vw` }
})

const isDesktop = shallowRef(false)
let desktopMql: MediaQueryList | undefined

function syncDesktop() {
	isDesktop.value = !!desktopMql?.matches
}

onMounted(() => {
	desktopMql = window.matchMedia(`(min-width: ${DESKTOP_MIN}px)`)
	syncDesktop()
	desktopMql.addEventListener("change", syncDesktop)
})

onBeforeUnmount(() => desktopMql?.removeEventListener("change", syncDesktop))

const repeat = computed(() => {
	const value = props.repeatCount
	if (typeof value === "number") return value
	return isDesktop.value ? (value.desktop ?? value.mobile) : value.mobile
})

const baseDir = computed(() => (props.defaultDirection === "right" ? -1 : 1))

const itemStyle = computed(() => {
	const padding = props.fit ? props.fitPadding : undefined

	return {
		marginInlineEnd: props.gap,
		gap: hasLogos.value ? props.gap : undefined,
		paddingTop: hasAccent.value ? `max(${padding ?? "0px"}, ${ACCENT_SPACE})` : padding,
		paddingBottom: padding,
	}
})

const { useGsapContext } = useGsap()

useGsapContext(({ gsap, ScrollTrigger }) => {
	if (!railEl.value) return

	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

	const FRICTION = 0.92
	const SMOOTHING = 0.18
	const VELOCITY_DIVISOR = 160
	const MAX_RAW_VELOCITY = 6000
	const MAX_DELTA_RATIO = 3
	const MAX_SCROLL_BOOST = 14
	const ASSETS_TIMEOUT = 1500

	let loop: ReturnType<typeof horizontalLoop> | null = null
	let items: HTMLElement[] = []
	let scrollTrigger: ReturnType<typeof ScrollTrigger.create> | null = null
	let intersectionObserver: IntersectionObserver | null = null
	let sizeObserver: ResizeObserver | null = null
	let lastWidth = 0
	let generation = 0
	let rawVelocity = 0
	let currentTimeScale = 1
	let scrollDir = 1
	let disposed = false
	let rebuildQueued = false

	function tick() {
		if (!loop) return
		const ratio = Math.min(gsap.ticker.deltaRatio(), MAX_DELTA_RATIO)
		rawVelocity *= Math.pow(FRICTION, ratio)

		const boost = gsap.utils.clamp(0, MAX_SCROLL_BOOST, rawVelocity / VELOCITY_DIVISOR)
		const target = baseDir.value * scrollDir * (1 + boost)

		const lerpFactor = 1 - Math.pow(1 - SMOOTHING, ratio)
		currentTimeScale += (target - currentTimeScale) * lerpFactor

		loop.timeScale(currentTimeScale)
	}

	function handleVisibilityChange() {
		if (!document.hidden) rawVelocity = 0
	}

	function watchSize(el: HTMLElement) {
		sizeObserver?.disconnect()
		lastWidth = el.offsetWidth
		sizeObserver = new ResizeObserver(() => {
			const w = el.offsetWidth
			if (w && w !== lastWidth) {
				lastWidth = w
				rebuild()
			}
		})
		sizeObserver.observe(el)
	}

	function teardown() {
		generation++
		document.removeEventListener("visibilitychange", handleVisibilityChange)
		intersectionObserver?.disconnect()
		sizeObserver?.disconnect()
		scrollTrigger?.kill()
		gsap.ticker.remove(tick)
		loop?.kill()
		if (items.length) gsap.set(items, { clearProps: "transform" })
		loop = null
		items = []
		scrollTrigger = null
		intersectionObserver = null
		sizeObserver = null
	}

	function rebuild() {
		if (disposed || rebuildQueued) return
		rebuildQueued = true

		waitUntilSafeToWork().then(() => {
			rebuildQueued = false
			if (disposed) return
			teardown()
			nextTick(init)
		})
	}

	function rebuildIfNeeded() {
		const first = items[0]
		if (loop && first && first.offsetWidth === lastWidth) return
		rebuild()
	}

	async function init() {
		const id = generation
		const rail = railEl.value

		await withTimeout(
			Promise.all([waitForFontsReady(fontsReady), rail && waitForImages(rail)]),
			ASSETS_TIMEOUT
		)
		await nextFrames(2)
		await waitUntilSafeToWork()

		if (id !== generation || !railEl.value || !wrapperEl.value) return

		items = Array.from(railEl.value.children) as HTMLElement[]
		const firstItem = items[0]
		const lastItem = items.at(-1)
		if (!firstItem || !lastItem) return

		watchSize(firstItem)

		if (!wrapperEl.value.offsetWidth || !firstItem.offsetWidth) return

		gsap.set(items, { clearProps: "transform" })

		currentTimeScale = baseDir.value
		rawVelocity = 0

		const gap = parseFloat(getComputedStyle(lastItem).marginRight) || 0

		loop = horizontalLoop(gsap, items, {
			repeat: -1,
			speed: props.baseSpeed,
			paddingRight: gap,
		})
		loop.pause()

		const duration = loop.duration()
		if (!Number.isFinite(duration) || duration <= 0) {
			loop.kill()
			loop = null
			gsap.set(items, { clearProps: "transform" })
			return
		}

		document.addEventListener("visibilitychange", handleVisibilityChange)

		if (reducedMotion) {
			loop.timeScale(baseDir.value)
			loop.play()
			return
		}

		intersectionObserver = new IntersectionObserver(
			([entry]) => {
				if (!entry) return

				if (entry.isIntersecting) {
					rawVelocity = 0
					loop?.play()
					gsap.ticker.add(tick)
				} else {
					loop?.pause()
					gsap.ticker.remove(tick)
				}
			},
			{ threshold: 0 }
		)
		intersectionObserver.observe(wrapperEl.value)

		scrollTrigger = ScrollTrigger.create({
			trigger: wrapperEl.value,
			start: "top bottom",
			end: "bottom top",
			invalidateOnRefresh: true,
			onUpdate(self) {
				scrollDir = self.direction || scrollDir
				const v = Math.min(Math.abs(self.getVelocity()), MAX_RAW_VELOCITY)
				rawVelocity = Math.max(rawVelocity, v)
			},
		})
	}

	init()

	const stopPropsWatch = watch([repeat, () => props.baseSpeed, baseDir], rebuild, {
		flush: "post",
	})

	const stopViewportResize = useViewportResize(rebuild, 200)

	const unhookTransition = nuxtApp.hook("page:transition:finish", rebuildIfNeeded)

	return () => {
		disposed = true
		unhookTransition()
		stopPropsWatch()
		stopViewportResize()
		teardown()
	}
}, wrapperEl)
</script>

<template>
	<div class="relative w-full overflow-x-clip" :style="stageStyle">
		<div class="relative w-full" :style="bandStyle" v-bind="$attrs">
			<div
				ref="wrapperEl"
				class="relative flex w-full items-center overflow-hidden"
				role="marquee"
				:aria-label="label"
				style="contain: style paint"
			>
				<div ref="railEl" class="flex w-max shrink-0">
					<span
						v-for="n in repeat"
						:key="n"
						class="size-fit shrink-0 whitespace-nowrap will-change-transform select-none"
						:class="[
							hasLogos ? 'flex items-center' : 'block',
							fit ? 'text-fit' : '',
							itemClass,
						]"
						:style="itemStyle"
						:aria-hidden="n > 1 ? 'true' : undefined"
					>
						<template v-if="hasLogos">
							<img
								v-for="logo in logos"
								:key="logo.src"
								:src="logo.src"
								:alt="logo.alt"
								:class="logoClass"
								class="max-w-none shrink-0 object-contain"
								draggable="false"
								decoding="async"
							/>
						</template>
						<template v-else>{{ text }}</template>
					</span>
				</div>
			</div>
		</div>
	</div>
</template>

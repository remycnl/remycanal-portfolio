<script setup lang="ts">
interface PatternHandle {
	pop: () => Promise<void>
	depop: () => Promise<void>
}

const props = withDefaults(
	defineProps<{
		title?: string
		text?: string
		label?: string
		to?: string
		stickers?: readonly string[]
	}>(),
	{
		stickers: () => [
			"/stickers/character_violet.svg",
			"/stickers/flower_violet.svg",
			"/stickers/dog_violet.svg",
			"/stickers/characterFull_violet.svg",
			"/stickers/computer_violet.svg",
		],
	}
)

const { t } = useI18n()
const localePath = useLocalePath()

const resolvedTitle = computed(() => props.title ?? t("home.contact.title"))
const resolvedText = computed(() => props.text ?? t("home.contact.text"))
const resolvedLabel = computed(() => props.label ?? t("home.contact.label"))
const resolvedTo = computed(() => props.to ?? localePath("/contact"))

const DESKTOP_QUERY = "(min-width: 1024px)"

const PATTERN_SCALES = [
	{ minWidth: 1536, scale: 0.5 },
	{ minWidth: 1280, scale: 0.6 },
	{ minWidth: 1024, scale: 0.75 },
	{ minWidth: 768, scale: 0.5 },
] as const

const REVEAL_THEME = { page: "violet", card: "black" } as const
const BUTTON_COLORS = {
	page: { pill: "violet", bubble: "violet", text: "white", icon: "white" },
	card: { pill: "black", bubble: "black", text: "white", icon: "white" },
} as const

const matchesDesktop = () => window.matchMedia(DESKTOP_QUERY).matches

const cardRef = useTemplateRef<HTMLElement>("card")
const patternRef = useTemplateRef<PatternHandle>("pattern")
const patternScale = ref(1)

const isDesktop = ref(import.meta.client ? matchesDesktop() : false)
const revealTheme = computed(() =>
	isDesktop.value ? REVEAL_THEME.page : REVEAL_THEME.card
)

let observer: IntersectionObserver | null = null
let unsubscribeResize: (() => void) | null = null
let started = false
let lastWidth = 0
let lastHeight = 0

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

function resolvePatternScale() {
	const width = window.innerWidth
	return PATTERN_SCALES.find((step) => width >= step.minWidth)?.scale ?? 1
}

async function onViewportResize() {
	isDesktop.value = matchesDesktop()

	const card = cardRef.value
	if (!card) return

	const width = card.clientWidth
	const height = card.clientHeight
	const scale = resolvePatternScale()
	const sameSize = Math.abs(width - lastWidth) < 2 && Math.abs(height - lastHeight) < 2
	if (sameSize && scale === patternScale.value) return

	lastWidth = width
	lastHeight = height
	patternScale.value = scale

	if (!started) return
	await nextTick()
	void patternRef.value?.pop()
}

onMounted(() => {
	const card = cardRef.value
	if (!card) return

	patternScale.value = resolvePatternScale()

	observer = new IntersectionObserver(
		async ([entry]) => {
			if (!entry?.isIntersecting) return
			observer?.disconnect()

			await Promise.race([document.fonts?.ready, wait(1000)])
			if (!card.isConnected) return

			lastWidth = card.clientWidth
			lastHeight = card.clientHeight
			started = true
			void patternRef.value?.pop()
		},
		{ threshold: 0.3 }
	)
	observer.observe(card)

	unsubscribeResize = useViewportResize(onViewportResize)
})

onBeforeUnmount(() => {
	observer?.disconnect()
	unsubscribeResize?.()
	unsubscribeResize = null
})
</script>

<template>
	<section class="section-p-x pb-edge -mt-70 md:-mt-120 lg:-mt-80 2xl:-mt-100">
		<div
			class="bg-violet p-edge relative isolate flex min-h-100 flex-col overflow-hidden rounded-lg text-white lg:grid lg:min-h-0 lg:grid-cols-2 lg:items-center lg:gap-12 lg:overflow-visible lg:rounded-none lg:bg-transparent lg:p-0 lg:text-black xl:gap-20"
		>
			<div
				v-text-reveal="{ theme: revealTheme, singlePhrase: true }"
				class="relative z-10 flex flex-col gap-5 lg:col-start-1 lg:row-start-1 lg:gap-8"
			>
				<h2
					:key="revealTheme"
					class="font-lineal-black max-w-[7em] text-[clamp(2.5rem,11.5vw,4rem)] leading-[0.95] tracking-[-0.03em] text-balance lg:text-[clamp(3.5rem,5.8vw,6.5rem)]"
				>
					{{ resolvedTitle }}
				</h2>
				<p
					class="max-w-[16em] text-[clamp(1.125rem,4.4vw,1.5rem)] leading-[1.2] text-pretty lg:text-[clamp(1.125rem,1.6vw,1.75rem)]"
				>
					{{ resolvedText }}
				</p>

				<div class="hidden self-start lg:block">
					<UiAnimatedButton
						data-reveal-follow
						v-bind="BUTTON_COLORS.page"
						:label="resolvedLabel"
						:to="resolvedTo"
						size="large"
					/>
				</div>
			</div>

			<div
				ref="card"
				class="lg:bg-violet absolute inset-0 z-0 overflow-hidden lg:relative lg:inset-auto lg:col-start-2 lg:row-start-1 lg:aspect-square lg:rounded-lg"
			>
				<UiStickerPattern
					ref="pattern"
					:srcs="stickers"
					:opacity="0.6"
					:scale="patternScale"
				/>

				<div class="absolute right-5 bottom-5 z-10 sm:right-8 sm:bottom-8 lg:hidden">
					<UiAnimatedButton
						pop
						pop-start="top 90%"
						v-bind="BUTTON_COLORS.card"
						class="w-full sm:w-auto"
						:label="resolvedLabel"
						:to="resolvedTo"
						size="large"
					/>
				</div>
			</div>
		</div>
	</section>
</template>

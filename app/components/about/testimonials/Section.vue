<script setup lang="ts">
import type { Testimonial } from "./Card.vue"

const { t, locale } = useI18n()

const themes = [
	{ card: "bg-lime text-black", avatar: "bg-lime-dark text-black" },
	{ card: "bg-violet text-white", avatar: "bg-violet-light text-black" },
	{ card: "bg-white text-black", avatar: "bg-gray-dark text-white" },
	{ card: "bg-black-light text-white", avatar: "bg-gray-dark text-white" },
]

const {
	data: testimonials,
	error,
	status,
} = useFetch<Testimonial[]>("/api/testimonials", {
	server: false,
	default: () => [],
})

const viewport = ref<HTMLElement | null>(null)
const track = ref<HTMLElement | null>(null)

const {
	dragging,
	canBack,
	canForward,
	ready,
	go,
	onPointerDown,
	onClickCapture,
	onViewportScroll,
	onFocusIn,
} = useStaggerCarousel(viewport, track, () => testimonials.value.length)

const isDesktopPointer = useDesktopPointer()

const isTablet = shallowRef(false)
const buttonSize = computed<"small" | "normal" | "medium">(() => {
	if (isDesktopPointer.value) return "medium"
	return isTablet.value ? "normal" : "small"
})
const mediaListeners = new AbortController()

onMounted(() => {
	const query = window.matchMedia("(min-width: 768px)")
	const sync = () => {
		isTablet.value = query.matches
	}

	sync()
	query.addEventListener("change", sync, { signal: mediaListeners.signal })
})

onBeforeUnmount(() => mediaListeners.abort())

const hovering = shallowRef(false)
const badgeLabels = {
	idle: t("testimonials.badge.drag"),
	press: t("testimonials.badge.drag"),
	drag: t("testimonials.badge.dragging"),
}

function onPointerOver(e: PointerEvent) {
	hovering.value = !(e.target as Element).closest("button")
}

const showArrows = computed(() => canBack.value || canForward.value)

const arrows = [
	{ key: "testimonials.prev", direction: -1, glyph: "←", delay: "delay-0" },
	{ key: "testimonials.next", direction: 1, glyph: "→", delay: "delay-100" },
] as const

// Badge au survol des flèches, une fois le pop terminé (duration-500 + delay-100)
const ARROWS_POP_MS = 600
const popped = shallowRef(false)
let popTimer = 0

watch(ready, (value) => {
	if (value) popTimer = window.setTimeout(() => (popped.value = true), ARROWS_POP_MS)
})

onBeforeUnmount(() => window.clearTimeout(popTimer))

const hoveredDirection = shallowRef<-1 | 1 | null>(null)

function onArrowEnter(e: PointerEvent, direction: -1 | 1) {
	if (e.pointerType !== "touch") hoveredDirection.value = direction
}

const arrowLabels = computed(() => {
	const direction = hoveredDirection.value
	if (!direction || !popped.value) return null
	if (!(direction < 0 ? canBack.value : canForward.value)) return null

	const label = t(direction < 0 ? "testimonials.badge.prev" : "testimonials.badge.next")
	return { idle: label, press: label, drag: label }
})

const formOpen = ref(false)
</script>

<template>
	<section
		id="testimonials"
		class="testimonials p-edge py-section overflow-x-clip [--gap:1rem] sm:[--gap:1.25rem]"
		aria-labelledby="testimonials-title"
	>
		<header class="mb-10 flex flex-wrap items-end justify-between gap-6">
			<div class="flex flex-col items-start">
				<span
					class="font-vg5000 box-fit bg-black-light text-lime mb-6 inline-block w-fit rounded-sm text-xs [--fit-x:1em] [--fit-y:0.6em] sm:text-sm"
					v-text-reveal="{ theme: 'white' }"
				>
					{{ t("testimonials.tag") }}
				</span>
				<h2
					id="testimonials-title"
					class="font-lineal-black max-w-2/3 text-[clamp(2.25rem,8.5vw,10rem)] leading-[0.82] font-normal tracking-[-0.035em] text-white uppercase"
					:class="locale === 'fr' ? 'lg:max-w-4xl' : 'lg:max-w-3xl'"
				>
					{{ t("testimonials.title") }}
				</h2>
			</div>
			<UiAnimatedButton
				pop
				pop-start="top 90%"
				:label="t('testimonials.cta')"
				:size="buttonSize"
				pill="white"
				bubble="white"
				text="violet"
				icon="violet"
				:nuxtlink="false"
				@click="formOpen = true"
			/>
		</header>

		<p
			v-if="!testimonials.length && (status === 'idle' || status === 'pending')"
			class="font-vg5000 text-sm text-white/60"
			aria-live="polite"
		>
			{{ t("testimonials.loading") }}
		</p>
		<p
			v-else-if="error && !testimonials.length"
			class="font-vg5000 text-sm text-white/60"
			role="status"
		>
			{{ t("testimonials.unavailable") }}
		</p>
		<p v-else-if="!testimonials.length" class="font-vg5000 text-sm text-white/60">
			{{ t("testimonials.empty") }}
		</p>

		<div v-else class="@container">
			<div
				ref="viewport"
				class="focus-visible:outline-lime mx-[calc(50cqw-50vw)] -mt-6 -mb-20 touch-pan-y touch-pinch-zoom overflow-hidden pt-6 pb-20 select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] focus-visible:outline-2 focus-visible:-outline-offset-2"
				:class="dragging ? 'cursor-grabbing' : 'pointer-fine:cursor-grab'"
				role="region"
				aria-roledescription="carousel"
				:aria-label="t('testimonials.carousel')"
				tabindex="0"
				data-lenis-prevent-touch
				@pointerdown="onPointerDown"
				@pointerover="onPointerOver"
				@pointerleave="hovering = false"
				@click.capture="onClickCapture"
				@scroll="onViewportScroll"
				@focusin="onFocusIn"
				@keydown.left.prevent="go(-1)"
				@keydown.right.prevent="go(1)"
				@dragstart.prevent
			>
				<ul
					ref="track"
					class="flex w-max gap-(--gap) px-[calc(50vw-50cqw)] will-change-transform"
				>
					<li
						v-for="(testimonial, index) in testimonials"
						:key="testimonial.id"
						class="w-[min(86cqw,26rem)] shrink-0 @2xl:w-[calc((100cqw-var(--gap))/2)] @5xl:w-[calc((100cqw-2*var(--gap))/3)]"
						role="group"
						aria-roledescription="slide"
						:aria-label="
							t('testimonials.slide', { current: index + 1, total: testimonials.length })
						"
					>
						<AboutTestimonialsCard
							:testimonial="testimonial"
							:theme="themes[index % themes.length]!"
						/>
					</li>
				</ul>
			</div>

			<div v-if="showArrows" class="relative mt-6 flex justify-end gap-2" :inert="!ready">
				<span
					v-for="arrow in arrows"
					:key="arrow.key"
					class="transition-[opacity,scale,translate] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none"
					:class="[
						arrow.delay,
						ready
							? 'translate-y-0 scale-100 opacity-100'
							: 'translate-y-3 scale-50 opacity-0',
					]"
					@pointerenter="onArrowEnter($event, arrow.direction)"
					@pointerleave="hoveredDirection = null"
				>
					<button
						class="font-vg5000 focus-visible:outline-lime grid size-11 cursor-pointer place-items-center text-2xl leading-none text-white focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default disabled:opacity-30"
						type="button"
						:aria-label="t(arrow.key)"
						:disabled="arrow.direction < 0 ? !canBack : !canForward"
						@click="go(arrow.direction)"
					>
						<span aria-hidden="true">{{ arrow.glyph }}</span>
					</button>
				</span>
			</div>
		</div>

		<Teleport v-if="isDesktopPointer" to="body">
			<LazyUiBadge
				:active="hovering || !!arrowLabels"
				:labels="arrowLabels ?? badgeLabels"
				bg-color="var(--color-black)"
				text-color="var(--color-white)"
			/>
		</Teleport>

		<AboutTestimonialsOverlay v-model="formOpen" />
	</section>
</template>

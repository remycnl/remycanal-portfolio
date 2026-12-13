<script lang="ts">
import type { Drawing } from "~/utils/drawing"
import type { SourceLocale, Translations } from "~/utils/testimonial-translation"

export interface Testimonial {
	id: string
	name: string
	role?: string | null
	message: string | null
	source_locale?: SourceLocale | null
	drawing: Drawing | null
	avatar_url: string | null
	translations?: Translations | null
}
</script>

<script setup lang="ts">
const props = defineProps<{
	testimonial: Testimonial
	theme: { card: string; avatar: string }
}>()

const { t, locale } = useI18n()

const translation = computed(() => availableTranslation(props.testimonial, locale.value))

const showTranslation = ref(false)
watch(locale, () => (showTranslation.value = false))

const translated = computed(() => (showTranslation.value ? translation.value : null))
const message = computed(() => translated.value?.message ?? props.testimonial.message)
const role = computed(() => translated.value?.role || props.testimonial.role)
const messageLang = computed(() =>
	translated.value ? locale.value : (props.testimonial.source_locale ?? undefined)
)

const article = ref<HTMLElement | null>(null)

function toggleTranslation() {
	showTranslation.value = !showTranslation.value
	article.value?.querySelector("[data-scroll]")?.scrollTo({ top: 0 })
}

const hasDrawing = computed(() => !!props.testimonial.drawing?.length)

const messageSize = computed(() => {
	const length = props.testimonial.message?.length ?? 0
	if (length > 260) return "text-lg leading-snug"
	if (length > 120) return "text-xl leading-snug"
	return "text-2xl leading-tight sm:text-3xl"
})

const initials = computed(() =>
	props.testimonial.name
		.trim()
		.split(/\s+/)
		.slice(0, 2)
		.map((part) => part[0])
		.join("")
		.toUpperCase()
)
</script>

<template>
	<article
		ref="article"
		data-card
		class="flex h-full max-h-[min(36rem,80svh)] min-h-[min(28rem,75svh)] flex-col gap-6 rounded-[1.75rem] p-6 sm:p-8"
		:class="theme.card"
	>
		<div class="flex min-h-0 flex-1 flex-col gap-3">
			<AboutTestimonialsScroll
				:label="t('testimonials.card.noteFrom', { name: testimonial.name })"
			>
				<p
					v-if="message"
					class="font-lineal-medium shrink-0 tracking-[-0.01em] text-balance whitespace-pre-line"
					:class="messageSize"
					:lang="messageLang"
					aria-live="polite"
				>
					{{ message }}
				</p>

				<div
					v-if="hasDrawing"
					class="@container-size grid min-h-40 flex-1 place-items-center"
				>
					<div class="size-[min(100cqw,100cqh)]">
						<AboutTestimonialsDrawingView
							:strokes="testimonial.drawing!"
							:label="t('testimonials.card.drawingFrom', { name: testimonial.name })"
						/>
					</div>
				</div>
			</AboutTestimonialsScroll>

			<button
				v-if="translation"
				type="button"
				class="font-vg5000 relative -my-3.5 inline-flex shrink-0 cursor-pointer items-center gap-2 self-start rounded-sm py-3.5 text-xs underline-offset-4 opacity-70 transition-opacity hover:underline hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-current motion-reduce:transition-none sm:text-sm"
				@click="toggleTranslation"
			>
				<svg
					class="size-3.5 shrink-0"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.75"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<path d="m5 8 6 6m-7 0 6-6 2-3M2 5h12M7 2h1m14 20-5-10-5 10m2-4h6" />
				</svg>
				{{
					showTranslation
						? t("testimonials.card.showOriginal")
						: t("testimonials.card.translate")
				}}
				<span class="sr-only">({{ testimonial.name }})</span>
			</button>
		</div>

		<footer class="flex shrink-0 items-center gap-3">
			<img
				v-if="testimonial.avatar_url"
				class="pointer-events-none size-11 shrink-0 rounded-full object-cover select-none"
				:src="testimonial.avatar_url"
				alt=""
				width="44"
				height="44"
				loading="lazy"
				draggable="false"
			/>
			<span
				v-else
				class="font-vg5000 grid size-11 shrink-0 place-items-center rounded-full text-sm"
				:class="theme.avatar"
				aria-hidden="true"
			>
				<span class="text-fit">{{ initials }}</span>
			</span>
			<div
				class="*:text-fit flex min-w-0 flex-col gap-2 whitespace-nowrap *:overflow-x-clip *:text-ellipsis"
			>
				<strong class="font-lineal-medium text-base">{{ testimonial.name }}</strong>
				<span v-if="role" class="text-sm opacity-60">
					{{ role }}
				</span>
			</div>
		</footer>
	</article>
</template>

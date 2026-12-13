<script lang="ts">
import type { Drawing } from "~/utils/drawing"

export interface Testimonial {
	id: string
	name: string
	role?: string | null
	message: string | null
	drawing: Drawing | null
	avatar_url: string | null
	translations?: Partial<Record<string, { message: string; role: string }>>
}
</script>

<script setup lang="ts">
const props = defineProps<{
	testimonial: Testimonial
	theme: { card: string; avatar: string }
}>()

const { t } = useI18n()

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
		data-card
		class="flex h-full max-h-[min(36rem,80svh)] min-h-[min(28rem,75svh)] flex-col gap-6 rounded-[1.75rem] p-6 sm:p-8"
		:class="theme.card"
	>
		<AboutTestimonialsScroll
			:label="t('testimonials.card.noteFrom', { name: testimonial.name })"
		>
			<p
				v-if="testimonial.message"
				class="font-lineal-medium shrink-0 tracking-[-0.01em] text-balance whitespace-pre-line"
				:class="messageSize"
			>
				{{ testimonial.message }}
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
				<span v-if="testimonial.role" class="text-sm opacity-60">
					{{ testimonial.role }}
				</span>
			</div>
		</footer>
	</article>
</template>

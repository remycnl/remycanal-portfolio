<script setup lang="ts">
import type { Drawing } from "~/utils/drawing"

defineProps<{ strokes: Drawing; label?: string }>()

const { t } = useI18n()
</script>

<template>
	<svg
		class="dv"
		viewBox="0 0 1000 1000"
		role="img"
		:aria-label="label ?? t('testimonials.drawingLeft')"
	>
		<path
			v-for="(stroke, i) in strokes"
			:key="i"
			:d="strokeToPath(stroke)"
			:stroke-width="getStrokeWidth(stroke)"
		/>
	</svg>
</template>

<style scoped>
.dv {
	display: block;
	width: 100%;
	aspect-ratio: 1;
}
.dv path {
	fill: none;
	stroke: currentColor;
	stroke-linecap: round;
	stroke-linejoin: round;
}
</style>

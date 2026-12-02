<script setup lang="ts">
const {
	src,
	alt = "",
	background,
} = defineProps<{
	src: string
	alt?: string
	background?: string
}>()

const frameStyle = computed(() => logoFrameStyle(background))
</script>

<template>
	<span
		class="border-gray-dark/50 shadow-frame block size-(--cv-frame,3.5rem) shrink-0 overflow-hidden rounded-sm border bg-white"
		:style="frameStyle"
	>
		<img
			:src
			:alt
			:aria-hidden="alt ? undefined : 'true'"
			loading="lazy"
			decoding="async"
			class="block size-full object-contain object-center p-[calc(var(--cv-frame,3.5rem)*0.12)]"
		/>
	</span>
</template>

<script lang="ts" setup>
import Media from "./Media.vue"

defineProps<{
	src: string
	alt?: string
	title?: string
	width?: number | string
	height?: number | string
}>()
</script>

<template>
	<Media
		as="span"
		:src="src"
		:alt="alt"
		:caption="title"
		:width="width"
		:height="height"
	/>
</template>

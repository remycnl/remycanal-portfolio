<script lang="ts" setup>
defineProps<{
	src: string
	alt?: string
	title?: string
	width?: number | string
	height?: number | string
}>()
</script>

<template>
	<LazyMedia
		as="span"
		:src="src"
		:alt="alt"
		:caption="title"
		:width="width"
		:height="height"
	/>
</template>

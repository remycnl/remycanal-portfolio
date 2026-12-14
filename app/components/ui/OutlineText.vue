<template>
	<span
		class="mt-[-0.3em] inline-block pt-[0.3em]"
		:class="fontClass"
		:style="active ? '' : 'filter: url(#nav-text-outline)'"
	>
		{{ text }}
	</span>
</template>

<script setup lang="ts">
defineProps<{
	text: string
	active: boolean
	fontClass?: string
}>()
</script>

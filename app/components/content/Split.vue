<script lang="ts" setup>
withDefaults(defineProps<{ variant?: "even" | "aside" }>(), { variant: "even" })
</script>

<template>
	<div data-split :data-variant="variant">
		<div><slot name="first" /></div>
		<div><slot name="second" /></div>
	</div>
</template>

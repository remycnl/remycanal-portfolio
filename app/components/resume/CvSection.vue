<script setup lang="ts">
defineProps<{ title?: string }>()

const titleId = useId()
</script>

<template>
	<section
		:aria-labelledby="title ? titleId : undefined"
		class="bg-gray-light section-p-xy lg:contents"
	>
		<div class="lg:section-p-xy lg:bg-white">
			<h2
				v-if="title"
				:id="titleId"
				v-text-reveal
				class="font-lineal-black mb-6 w-fit text-3xl uppercase sm:text-4xl"
			>
				{{ title }}
			</h2>
		</div>

		<div class="lg:section-p-xy lg:bg-gray-light">
			<slot />
		</div>
	</section>
</template>

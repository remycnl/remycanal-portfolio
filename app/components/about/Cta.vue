<template>
	<div class="section-p-xy flex w-full items-center justify-center overflow-x-clip">
		<div
			class="mb-30 flex w-full max-w-[20em] flex-col gap-(--cta-line-gap) text-[clamp(1.5rem,5.8vw,4.75rem)] text-white [--cta-line-gap:0.35em] [--cta-step:1.4em]"
		>
			<AboutCtaLink
				:to="localePath('/resume')"
				:lead="t('about.cta.resume.lead')"
				:text="t('about.cta.resume.text')"
				class="self-start"
			/>
			<AboutCtaLink
				:to="localePath('/contact')"
				:lead="t('about.cta.contact.lead')"
				:text="t('about.cta.contact.text')"
				align="right"
				class="self-end"
			/>
		</div>
	</div>
</template>

<script lang="ts" setup>
const { t } = useI18n()
const localePath = useLocalePath()
</script>

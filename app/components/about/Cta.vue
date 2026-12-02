<template>
	<div class="section-p-xy flex w-full items-center justify-center overflow-x-clip">
		<div
			class="mb-30 flex w-full max-w-[20em] flex-col gap-(--cta-line-gap) text-[clamp(1.5rem,5.8vw,4.75rem)] text-white [--cta-line-gap:0.35em] [--cta-step:1.4em]"
		>
			<AboutCtaLink
				to="/resume"
				lead="A little more about me,"
				text="my resume,"
				class="self-start"
			/>
			<AboutCtaLink
				to="/contact"
				lead="or maybe we should"
				text="just talk?"
				align="right"
				class="self-end"
			/>
		</div>
	</div>
</template>

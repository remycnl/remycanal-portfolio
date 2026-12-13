<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()

const heroRef = useTemplateRef<HTMLElement>("heroRef")

useStackSection(heroRef, {
	scaleTo: 0.72,
	rotateTo: -4,
	roundedClass: "rounded-t-lg",
})
</script>

<template>
	<section
		ref="heroRef"
		class="section-p-x pb-section bg-grid-white relative flex h-svh w-full flex-col items-center justify-center overflow-hidden bg-white text-black shadow-xl"
	>
		<HomeHeroMessage
			:message="t('home.hero.message')"
			:hover-message="t('home.hero.hoverMessage')"
			:to="localePath('/contact')"
			icon="/icons/notification.svg"
		/>
		<UiGridBeams theme="white" />
		<div
			class="pointer-events-none absolute bottom-0 left-0 z-10 select-none"
			aria-hidden="true"
		>
			<UiInfiniteHorizontalLoop
				:text="t('home.hero.marquee')"
				item-class="uppercase font-lineal-heavy text-[20vw] leading-none text-lime pr-[10vw] [word-spacing:0.15em]"
				:base-speed="1"
			/>
		</div>

		<h1 class="sr-only">{{ t("home.hero.srTitle") }}</h1>

		<div
			aria-hidden="true"
			class="font-vg5000 section-p-x-reset text-shadow-lime relative z-10 flex h-full w-full flex-col justify-between pt-25 pb-15 text-xl whitespace-nowrap text-shadow-sm md:h-fit md:flex-row"
		>
			<div class="flex items-baseline-last gap-5 self-start md:self-auto">
				<div
					v-text-reveal="{ singlePhrase: true, immediate: true }"
					class="flex flex-col"
				>
					<span>{{ t("home.hero.line1") }} </span>
					<span>{{ t("home.hero.line2") }}</span>
				</div>
				<UiShapeStripes data-reveal-follow class="text-lime h-4 w-4 md:h-6 md:w-6" />
			</div>
			<div class="flex items-baseline-last gap-5 self-end md:self-auto">
				<UiShapeCross data-reveal-follow class="text-lime h-4 w-4 md:h-6 md:w-6" />
				<div
					v-text-reveal="{ singlePhrase: true, immediate: true }"
					class="flex flex-col items-end"
				>
					<span>{{ t("home.hero.line3") }}</span>
					<span>{{ t("home.hero.line4") }}</span>
				</div>
			</div>
		</div>

		<div
			class="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
		>
			<AppLogoScene class="pointer-events-auto" />
		</div>
	</section>
</template>

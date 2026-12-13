<script setup lang="ts">
const { t } = useI18n()

definePageMeta({
	transitionBase: "var(--color-white)",
	transitionAccent: "var(--color-lime)",
	transitionDirection: { desktop: "corners", mobile: "bottom" },
	loaderTheme: "dark",
})

usePageSeo({
	title: t("home.seo.title"),
	description: t("home.seo.description"),
	keywords: t("home.seo.keywords"),
})
</script>

<template>
	<div class="min-h-svh bg-white">
		<div class="bg-lime">
			<HomeHero />
			<div class="relative z-20">
				<HomeAbout />
			</div>
		</div>
		<HomeFeaturedProjects />
		<HomePlaygroundCTA />
		<HomeResume />
		<HomeBlog />
		<HomeQuote />
		<HomeContact />
	</div>
</template>

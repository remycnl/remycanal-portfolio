<script setup lang="ts">
definePageMeta({
	transitionBase: "var(--color-white)",
	transitionAccent: "var(--color-lime)",
	transitionDirection: { desktop: "corners", mobile: "bottom" },
	loaderTheme: "light",
})

usePageSeo({
	title: "Creative Developer & Designer in Lyon",
	description:
		"Rémy Canal is a creative developer and designer in Lyon, France, crafting distinctive websites and digital products through thoughtful UI/UX and interaction design.",
	keywords: [
		"creative developer Lyon",
		"web designer Lyon",
		"web development",
		"UI/UX design",
		"creative coding",
	],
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

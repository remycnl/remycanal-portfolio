<script setup lang="ts">
import { CHARACTER_MODEL_URL } from "@/constants/logo"

definePageMeta({
	transitionBase: "var(--color-lime)",
	transitionAccent: "var(--color-black)",
	transitionDirection: { desktop: "bottom", mobile: "top" },
	loaderTheme: "light",
})

usePageSeo({
	title: "Experience & Resume",
	description:
		"Explore the experience, education, skills and selected achievements of Rémy Canal, a creative developer and designer based in Lyon, France.",
	keywords: [
		"Rémy Canal resume",
		"creative developer experience",
		"web developer Lyon",
		"UI/UX designer",
		"web development skills",
	],
})

useLogoScenePreload(CHARACTER_MODEL_URL, { keepAlive: false })
</script>

<template>
	<div class="min-h-screen">
		<ResumeHero />
		<ResumeCurriculumVitae />
	</div>
</template>

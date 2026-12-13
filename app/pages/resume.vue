<script setup lang="ts">
import { CHARACTER_MODEL_URL } from "@/constants/logo"

const { t } = useI18n()

definePageMeta({
	transitionBase: "var(--color-lime)",
	transitionAccent: "var(--color-black)",
	transitionDirection: { desktop: "bottom", mobile: "top" },
	loaderTheme: "light",
})

usePageSeo({
	title: t("resume.seo.title"),
	description: t("resume.seo.description"),
	keywords: t("resume.seo.keywords"),
})

useLogoScenePreload(CHARACTER_MODEL_URL, { keepAlive: false })
</script>

<template>
	<div class="min-h-screen">
		<ResumeHero />
		<ResumeCurriculumVitae />
	</div>
</template>

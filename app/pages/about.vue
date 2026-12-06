<template>
	<div class="bg-black">
		<AboutHero />
		<AboutWhoiam />
		<AboutServices />
		<div class="py-section">
			<UiInfiniteHorizontalLoop
				:logos="clients"
				:rotate="-3"
				item-class="py-10 md:py-16"
				gap="clamp(3rem, 8vw, 8rem)"
				logo-class="h-10 w-auto md:h-14"
				:repeat-count="6"
				bg="var(--color-black-light)"
			/>
		</div>
		<TestimonialsSection />
		<!-- <AboutAwards
			:awards="[
				{
					title: 'Site of the Day',
					organization: 'Awwwards',
					project: 'Nom du projet',
					year: 2026,
					url: 'https://…',
				},
			]"
		/> -->
		<AboutCta />
	</div>
</template>

<script lang="ts" setup>
import TestimonialsSection from "~/components/about/testimonials/TestimonialsSection.vue"

usePageSeo({
	title: "About | Creative Developer & Designer",
	description:
		"Meet Rémy Canal, a French creative developer and designer in Lyon. Explore his approach to UI/UX, web development, branding and motion design.",
	keywords: [
		"Rémy Canal",
		"creative developer Lyon",
		"web designer",
		"UI/UX design",
		"web development",
		"motion design",
	],
})

const clients = [
	{ src: "/clients/vikl.svg", alt: "Vikl" },
	{ src: "/clients/musee_des_confluences.svg", alt: "Musée des Confluences" },
]

definePageMeta({
	footerTheme: "lime",
	clickEffectTheme: "lime",
	transitionBase: "var(--color-black)",
	transitionAccent: "var(--color-lime)",
	transitionDirection: { desktop: "right", mobile: "bottom" },
	loaderTheme: "light",
})
</script>

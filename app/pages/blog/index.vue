<script lang="ts" setup>
import { formatPostLabel } from "@/utils/content"

definePageMeta({
	transitionBase: "var(--color-white)",
	transitionAccent: "var(--color-violet)",
	transitionDirection: { desktop: "left", mobile: "top" },
	loaderTheme: "dark",
})

const { data: posts, error } = await useAsyncData(
	"blog-posts",
	() =>
		queryCollection("blog")
			.order("comingSoon", "DESC")
			.order("date", "DESC")
			.order("title", "ASC")
			.select("path", "title", "date", "comingSoon", "image")
			.all(),
	{ default: () => [] }
)

const { loopRef, loopStyle } = useLoopHeight()
const router = useRouter()
const titleTag = computed(() =>
	router.currentRoute.value.path.replace(/\/+$/, "") === "/blog" ? "h1" : "h2"
)

usePageSeo({
	title: "Blog | Design, Development & Digital Products",
	description:
		"Notes from Rémy Canal on interface design, creative development, Nuxt, motion and the ideas shaping digital products.",
	keywords: [
		"web design articles",
		"creative development",
		"Nuxt",
		"interface design",
		"motion design",
		"digital products",
	],
})
</script>

<template>
	<div class="relative flex min-h-svh w-full flex-col bg-white" :style="loopStyle">
		<UiPageHeader
			tint="violet"
			:title-tag="titleTag"
			:stickers="[
				'/stickers/character_violet.svg',
				'/stickers/flower_violet.svg',
				'/stickers/dog_violet.svg',
				'/stickers/characterFull_violet.svg',
				'/stickers/cursor_violet.svg',
				'/stickers/computer_violet.svg',
			]"
		>
			<template #title>Welcome to my blog.<br />Side quests included.</template>
			<template #description>
				I also have thoughts...<br />Occasionally, I write them down.
			</template>
		</UiPageHeader>

		<div class="relative z-10 flex flex-1 flex-col bg-white">
			<UiInfiniteHorizontalLoop
				:ref="loopRef"
				text="Blog"
				class="text-gray-light relative z-10 pt-4 [word-spacing:1em]"
			/>
			<UiCardGrid
				v-slot="{ item, cellClass }"
				:items="posts"
				:error="Boolean(error)"
				theme="white"
				tint="violet"
				label="Read article"
				press-label="Open article"
				error-title="The articles could not be loaded."
				empty-text="No articles published yet."
			>
				<UiCard
					:title="item.title"
					title-tag="h2"
					:image="item.image"
					:date="formatPostLabel(item)"
					:href="item.path"
					overlay
					:class="cellClass"
				/>
			</UiCardGrid>
		</div>
	</div>
</template>

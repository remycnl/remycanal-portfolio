<script lang="ts" setup>
import type { MetaItem } from "@/components/layout/OverlayMeta.vue"
import { formatPostLabel } from "@/utils/content"

definePageMeta({
	overlay: { theme: "white", parent: "/blog" },
	transitionBase: "var(--color-white)",
	transitionAccent: "var(--color-violet)",
	transitionDirection: { desktop: "left", mobile: "top" },
	loaderTheme: "dark",
})

const route = useRoute()

const { data: post, error } = await useAsyncData(`blog-${route.path}`, () =>
	queryCollection("blog").path(route.path).first()
)

if (error.value || !post.value) throw notFound()

const next = await useNextEntry("blog")

const meta: MetaItem[] = [
	{
		label: "Date",
		value: formatPostLabel(post.value),
		datetime:
			post.value.comingSoon || !post.value.date
				? undefined
				: new Date(post.value.date).toISOString(),
	},
	{ label: "Author", value: post.value.author },
]

useEntrySeo(post.value)
</script>

<template>
	<LayoutOverlayArticle
		v-if="post"
		:title="post.title"
		:meta="meta"
		:tags="post.tags"
		:image="post.image"
		:video="post.video"
		ratio="16 / 9"
		:doc="post"
		:next="next"
		background="var(--color-white)"
		tone="black"
	/>
</template>

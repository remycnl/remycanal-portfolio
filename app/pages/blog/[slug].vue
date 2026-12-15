<script lang="ts" setup>
import type { MetaItem } from "@/components/layout/Overlay/Meta.vue"
import { formatPostLabel } from "@/utils/content"
import { useContentCollection } from "@/composables/useContentCollection"

const { collection } = useContentCollection()
const { t } = useI18n()

definePageMeta({
	overlay: { theme: "white", parent: "/blog" },
	transitionBase: "var(--color-white)",
	transitionAccent: "var(--color-violet)",
	transitionDirection: { desktop: "left", mobile: "top" },
	loaderTheme: "dark",
})

const route = useRoute()

const { data: post, error } = await useAsyncData(`blog-${route.path}`, () =>
	queryCollection(collection("blog")).path(route.path).first()
)

if (error.value || !post.value) throw notFound()

const next = await useNextEntry(collection("blog"))

const meta: MetaItem[] = [
	{
		label: t("meta.date"),
		value: formatPostLabel(post.value, t("blog.comingSoon")),
		datetime:
			post.value.comingSoon || !post.value.date
				? undefined
				: new Date(post.value.date).toISOString(),
	},
	{ label: t("meta.author"), value: post.value.author },
]

useEntrySeo(post.value)
</script>

<template>
	<LayoutOverlayArticle
		v-if="post"
		:title="post.title"
		:meta="meta"
		:image="post.image"
		:video="post.video"
		:tags="post.tags"
		ratio="16 / 9"
		:doc="post"
		:next="next"
		background="var(--color-white)"
		tone="black"
	/>
</template>

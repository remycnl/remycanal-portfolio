<script lang="ts" setup>
import type { MetaItem } from "@/components/layout/Overlay/Meta.vue"
import { useContentCollection } from "@/composables/useContentCollection"

const { collection } = useContentCollection()
const { t, locale } = useI18n()

definePageMeta({
	footerTheme: "lime",
	clickEffectTheme: "lime",
	overlay: { theme: "black", parent: "/playground" },
	transitionBase: "var(--color-black)",
	transitionAccent: "var(--color-lime)",
	transitionDirection: { desktop: "corners", mobile: "top" },
	loaderTheme: "light",
})

const route = useRoute()

const { data: item, error } = await useAsyncData(`playground-${route.path}`, () =>
	queryCollection(collection("playground")).path(route.path).first()
)

if (error.value || !item.value) throw notFound()

const next = await useNextEntry(collection("playground"))

const date = new Date(item.value.date)

const meta: MetaItem[] = [
	{
		label: t("meta.date"),
		value: new Intl.DateTimeFormat(locale.value, {
			day: "numeric",
			month: "long",
			year: "numeric",
			timeZone: "UTC",
		}).format(date),
		datetime: date.toISOString(),
	},
]

useEntrySeo(item.value)
</script>

<template>
	<LayoutOverlayArticle
		v-if="item"
		:title="item.title"
		:meta="meta"
		:tags="item.tags"
		:image="item.image"
		:image-width="item.width"
		:image-height="item.height"
		:video="item.video"
		:doc="item"
		:next="next"
		background="var(--color-black)"
		tone="white"
	/>
</template>

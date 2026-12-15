<script lang="ts" setup>
import type { MetaItem } from "@/components/layout/Overlay/Meta.vue"
import { workToneText } from "@/utils/work.ts"
import { useContentCollection } from "@/composables/useContentCollection"

const { collection } = useContentCollection()
const { t, locale } = useI18n()

definePageMeta({
	footerTheme: "lime",
	clickEffectTheme: "black",
	overlay: { theme: "black", parent: "/work" },
	transitionBase: "var(--color-black)",
	transitionAccent: "var(--color-lime)",
	transitionDirection: { desktop: "right", mobile: "bottom" },
	loaderTheme: "dark",
})

const route = useRoute()

const { data: item, error } = await useAsyncData(`work-${route.path}`, () =>
	queryCollection(collection("work")).path(route.path).first()
)

if (error.value || !item.value) throw notFound()

const next = await useNextEntry(collection("work"))

const meta: MetaItem[] = [
	{
		label: t("meta.date"),
		value: new Intl.DateTimeFormat(locale.value, {
			month: "long",
			year: "numeric",
			timeZone: "UTC",
		}).format(new Date(item.value.date)),
		datetime: item.value.date,
	},
]

if (item.value.client) meta.push({ label: t("meta.client"), value: item.value.client })
if (item.value.role) meta.push({ label: t("meta.role"), value: item.value.role })
if (item.value.url) {
	meta.push({
		label: t("meta.link"),
		value: new URL(item.value.url).hostname.replace(/^www\./, ""),
		href: item.value.url,
	})
}

const tone = workToneText(item.value.tone)

useEntrySeo(item.value)
</script>

<template>
	<LayoutOverlayArticle
		v-if="item"
		:title="item.title"
		:meta="meta"
		:tags="item.tags"
		:image="item.image"
		:video="item.video"
		ratio="16 / 10"
		:doc="item"
		:next="next"
		:background="item.tone"
		:tone="tone"
		:reveal="tone === 'white' ? 'black' : 'white'"
		accent="currentColor"
	/>
</template>

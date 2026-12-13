<script lang="ts" setup>
import { useContentCollection } from "@/composables/useContentCollection"

const { collection } = useContentCollection()
const { t, locale } = useI18n()
const localePath = useLocalePath()

interface PlaygroundCard {
	path: string
	title: string
	date: string
	image: string
	width?: number
	height?: number
}

definePageMeta({
	footerTheme: "lime",
	clickEffectTheme: "lime",
	transitionBase: "var(--color-black)",
	transitionAccent: "var(--color-lime)",
	transitionDirection: { desktop: "corners", mobile: "top" },
	loaderTheme: "light",
})

usePageSeo({
	title: t("playground.seo.title"),
	description: t("playground.seo.description"),
	keywords: t("playground.seo.keywords"),
})

function toDimension(value: unknown): number | undefined {
	const number = Number(value)
	return Number.isFinite(number) && number > 0 ? number : undefined
}

const { data: items, error } = await useAsyncData<PlaygroundCard[]>(
	`playground-${locale.value}`,
	async () => {
		const entries = await queryCollection(collection("playground"))
			.order("date", "DESC")
			.select("path", "title", "date", "image", "width", "height")
			.all()

		return entries.map((entry) => ({
			path: entry.path,
			title: entry.title,
			date: String(entry.date),
			image: entry.image,
			width: toDimension(entry.width),
			height: toDimension(entry.height),
		}))
	},
	{ default: () => [] }
)

const { loopRef, loopStyle } = useLoopHeight()

const router = useRouter()
const trimSlash = (path: string) => path.replace(/\/+$/, "") || "/"

const titleTag = computed(() =>
	trimSlash(router.currentRoute.value.path) === trimSlash(localePath("/playground"))
		? "h1"
		: "h2"
)

const dateFormatter = computed(
	() =>
		new Intl.DateTimeFormat(locale.value, {
			month: "short",
			year: "numeric",
			timeZone: "UTC",
		})
)
const formatDate = (date: string) => dateFormatter.value.format(new Date(date))

function ratioOf(item: PlaygroundCard) {
	return item.width && item.height ? item.width / item.height : undefined
}
</script>

<template>
	<div
		class="relative flex min-h-svh w-full flex-col bg-black text-white"
		:style="loopStyle"
	>
		<UiPageHeader
			tint="lime"
			shape="ovals"
			:title-tag="titleTag"
			:stickers="[
				'/stickers/character_lime.svg',
				'/stickers/flower_lime.svg',
				'/stickers/dog_lime.svg',
				'/stickers/characterFull_lime.svg',
				'/stickers/cursor_lime.svg',
				'/stickers/computer_lime.svg',
			]"
		>
			<template #title>
				{{ t("playground.header.titleLine1") }}<br />{{
					t("playground.header.titleLine2")
				}}
			</template>
			<template #description>
				{{ t("playground.header.descriptionLine1") }}<br />{{
					t("playground.header.descriptionLine2")
				}}
			</template>
		</UiPageHeader>

		<div class="relative z-10 flex flex-1 flex-col bg-black">
			<UiInfiniteHorizontalLoop
				:ref="loopRef"
				:text="t('nav.playground')"
				class="text-black-light relative z-10 pt-4 [word-spacing:1em]"
			/>
			<UiCardGrid
				v-slot="{ item, cellClass }"
				:items="items"
				:get-ratio="ratioOf"
				:error="Boolean(error)"
				theme="black"
				tint="lime"
				:label="t('playground.grid.label')"
				:press-label="t('playground.grid.pressLabel')"
				:error-title="t('playground.grid.error')"
				:empty-text="t('playground.grid.empty')"
			>
				<UiCard
					:title="item.title"
					title-tag="h2"
					:image="item.image"
					:width="item.width"
					:height="item.height"
					:date="formatDate(item.date)"
					:href="item.path"
					overlay
					:class="cellClass"
				/>
			</UiCardGrid>
		</div>
	</div>
</template>

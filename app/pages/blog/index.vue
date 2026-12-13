<script lang="ts" setup>
import { formatPostLabel } from "@/utils/content"
import { useContentCollection } from "@/composables/useContentCollection"

const { collection } = useContentCollection()
const { t, locale } = useI18n()
const localePath = useLocalePath()

definePageMeta({
	transitionBase: "var(--color-white)",
	transitionAccent: "var(--color-violet)",
	transitionDirection: { desktop: "left", mobile: "top" },
	loaderTheme: "dark",
})

usePageSeo({
	title: t("blog.seo.title"),
	description: t("blog.seo.description"),
	keywords: t("blog.seo.keywords"),
})

const { data: posts, error } = await useAsyncData(
	`blog-posts-${locale.value}`,
	() =>
		queryCollection(collection("blog"))
			.order("comingSoon", "DESC")
			.order("date", "DESC")
			.order("title", "ASC")
			.select("path", "title", "date", "comingSoon", "image")
			.all(),
	{ default: () => [] }
)

const { loopRef, loopStyle } = useLoopHeight()

const router = useRouter()
const trimSlash = (path: string) => path.replace(/\/+$/, "") || "/"

const titleTag = computed(() =>
	trimSlash(router.currentRoute.value.path) === trimSlash(localePath("/blog"))
		? "h1"
		: "h2"
)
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
			<template #title>
				{{ t("blog.header.titleLine1") }}<br />{{ t("blog.header.titleLine2") }}
			</template>
			<template #description>
				{{ t("blog.header.descriptionLine1") }}<br />{{
					t("blog.header.descriptionLine2")
				}}
			</template>
		</UiPageHeader>

		<div class="relative z-10 flex flex-1 flex-col bg-white">
			<UiInfiniteHorizontalLoop
				:ref="loopRef"
				:text="t('nav.blog')"
				class="text-gray-light relative z-10 pt-4 [word-spacing:1em]"
			/>
			<UiCardGrid
				v-slot="{ item, cellClass }"
				:items="posts"
				:error="Boolean(error)"
				theme="white"
				tint="violet"
				:label="t('blog.grid.label')"
				:press-label="t('blog.grid.pressLabel')"
				:error-title="t('blog.grid.error')"
				:empty-text="t('blog.grid.empty')"
			>
				<UiCard
					:title="item.title"
					title-tag="h2"
					:image="item.image"
					:date="formatPostLabel(item, t('blog.comingSoon'))"
					:href="item.path"
					overlay
					:class="cellClass"
				/>
			</UiCardGrid>
		</div>
	</div>
</template>

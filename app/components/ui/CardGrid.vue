<script setup lang="ts" generic="T extends { path: string }">
import type { CardTheme, CardTint } from "@/composables/useCardGrid"

interface Props {
	items: readonly T[]
	/** Background the grid sits on. */
	theme?: CardTheme
	/** Accent color of the cursor badge and of the teaser overlay of the cards. */
	tint?: CardTint
	/** Cursor badge label while a card is hovered. */
	label?: string
	/** Cursor badge label while a card is pressed. Defaults to `label`, so only the pill scale animates. */
	pressLabel?: string
	/** Cursor badge label once a card has been clicked and navigation is pending. */
	loadingLabel?: string
	/** Ratio (width / height) of an item. When provided, the card sizes of each row are arranged by format. The editorial rhythm is kept in all cases. */
	getRatio?: (item: T) => number | undefined
	error?: boolean
	errorTitle?: string
	emptyText?: string
}

const {
	items,
	theme = "white",
	tint = "lime",
	label,
	pressLabel,
	loadingLabel,
	getRatio,
	error = false,
	errorTitle,
	emptyText,
} = defineProps<Props>()

defineSlots<{
	default(props: { item: T; cellClass: string }): unknown
}>()

const { t } = useI18n()

const textTones: Record<CardTheme, string> = {
	white: "text-black/60",
	black: "text-white/60",
}

const cells = computed(() => buildCardCells(items, { getRatio }))

const badge = provideCardGrid({
	theme,
	tint,
	label: label ?? t("ui.open"),
	pressLabel,
	loadingLabel: loadingLabel ?? t("featured.loading"),
})
</script>

<template>
	<div class="section-p-xy relative isolate">
		<UiBadgeCursor :badge="badge" />

		<div v-if="error" :class="[textTones[theme], 'max-w-lg']">
			<p class="font-lineal-medium text-xl">{{ errorTitle ?? t("ui.loadError") }}</p>
			<p class="mt-3 text-sm">{{ t("ui.retry") }}</p>
		</div>

		<div
			v-else-if="cells.length"
			class="grid grid-cols-24 items-start gap-x-0 gap-y-14 md:gap-x-4 md:gap-y-20 lg:gap-x-6 lg:gap-y-24"
		>
			<template v-for="cell in cells" :key="cell.item.path">
				<slot :item="cell.item" :cell-class="cell.class" />
			</template>
		</div>

		<p v-else :class="textTones[theme]">{{ emptyText ?? t("ui.empty") }}</p>
	</div>
</template>

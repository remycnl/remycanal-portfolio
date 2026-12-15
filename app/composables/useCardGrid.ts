import type { InjectionKey, MaybeRefOrGetter } from "vue"
import type { RevealSlot } from "@/composables/useRowReveal"

export type CardTint = "lime" | "violet"
export type CardTheme = "white" | "black"

interface CardGridOptions {
	/** Background the grid sits on. Drives the text colors and the frame of its cards. */
	theme?: CardTheme
	/** Accent color of the cursor badge and of the teaser overlay of its cards. */
	tint?: CardTint
	/** Cursor badge label while a card is hovered. Defaults to `ui.open`. */
	label?: MaybeRefOrGetter<string | undefined>
	/** Cursor badge label while a card is pressed. Defaults to `label`, so only the pill scale animates. */
	pressLabel?: MaybeRefOrGetter<string | undefined>
	/** Cursor badge label once a card has been clicked and navigation is pending. Defaults to `featured.loading`. */
	loadingLabel?: MaybeRefOrGetter<string | undefined>
}

interface CardGridContext {
	theme: CardTheme
	tint: CardTint
	slotFor: (card: HTMLElement) => RevealSlot
	onEnter: () => void
	onLeave: () => void
	onPress: () => void
	onRelease: () => void
	onOpen: (brief?: boolean) => void
}

const CARD_GRID_KEY: InjectionKey<CardGridContext> = Symbol("card-grid")

const TINT_COLORS: Record<CardTint, { bgColor: string; textColor: string }> = {
	lime: { bgColor: "var(--color-lime)", textColor: "var(--color-black)" },
	violet: { bgColor: "var(--color-violet)", textColor: "var(--color-white)" },
}

export function provideCardGrid({
	theme = "white",
	tint = "lime",
	label,
	pressLabel,
	loadingLabel,
}: CardGridOptions = {}) {
	const { t } = useI18n()
	const interaction = useBadgeInteraction({ label, pressLabel, loadingLabel })
	const { slotFor } = useRowReveal()

	const labels = computed(() => {
		const view = toValue(label) ?? t("ui.open")
		return {
			view,
			press: toValue(pressLabel) ?? view,
			loading: toValue(loadingLabel) ?? t("featured.loading"),
		}
	})

	const badge = useBadgePresentation({
		active: interaction.active,
		state: interaction.state,
		labels,
		bgColor: TINT_COLORS[tint].bgColor,
		textColor: TINT_COLORS[tint].textColor,
	})

	provide(CARD_GRID_KEY, {
		theme,
		tint,
		slotFor,
		onEnter: interaction.onEnter,
		onLeave: interaction.onLeave,
		onPress: interaction.onPress,
		onRelease: interaction.onRelease,
		onOpen: interaction.onOpen,
	})

	return badge
}

export function useCardGridContext() {
	return inject(CARD_GRID_KEY, null)
}

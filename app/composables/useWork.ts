export function useWork() {
	const { t } = useI18n()

	const interaction = useBadgeInteraction({
		label: () => t("featured.view"),
		pressLabel: () => t("featured.press"),
		loadingLabel: () => t("featured.loading"),
		loadingOnOpen: false,
	})

	return {
		isActive: interaction.active,
		state: interaction.state,
		badge: interaction.badge,
		onEnter: interaction.onEnter,
		onLeave: interaction.onLeave,
		onPress: interaction.onPress,
		onRelease: interaction.onRelease,
		onOpen: interaction.onOpen,
	}
}

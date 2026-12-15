import type { BadgeProps, BadgeState } from "@/components/ui/Badge.vue"

interface BadgeInteractionOptions {
	/** Libellé au survol. Absent : `ui.open`. */
	label?: MaybeRefOrGetter<string | undefined>
	/** Libellé à l'appui. Absent : le même que `label`. */
	pressLabel?: MaybeRefOrGetter<string | undefined>
	/** Libellé pendant l'ouverture. Absent : `featured.loading`. */
	loadingLabel?: MaybeRefOrGetter<string | undefined>
	loadingOnOpen?: boolean
}

interface BadgePresentationOptions {
	active: MaybeRefOrGetter<boolean>
	state?: MaybeRefOrGetter<BadgeState | undefined>
	labels?: MaybeRefOrGetter<BadgeProps["labels"]>
	bgColor?: MaybeRefOrGetter<string>
	textColor?: MaybeRefOrGetter<string>
	offset?: MaybeRefOrGetter<BadgeProps["offset"]>
}

export function useBadgePresentation(options: BadgePresentationOptions) {
	return computed<BadgeProps>(() => ({
		active: toValue(options.active),
		state: toValue(options.state),
		labels: toValue(options.labels),
		bgColor: toValue(options.bgColor),
		textColor: toValue(options.textColor),
		offset: toValue(options.offset),
	}))
}

export function useBadgeInteraction({
	label,
	pressLabel,
	loadingLabel,
	loadingOnOpen = true,
}: BadgeInteractionOptions = {}) {
	const { t } = useI18n()
	const isOpening = useOpening()
	const { opening, open } = useBriefOpening()
	const isHovering = shallowRef(false)
	const isPressed = shallowRef(false)

	const isLoading = computed(() => isOpening.value || opening.value)
	const active = computed(() => isHovering.value || isLoading.value)
	const state = computed<BadgeState>(() => {
		if (isLoading.value) return "loading"
		return isPressed.value ? "press" : "view"
	})

	function onEnter(event?: PointerEvent) {
		isHovering.value = !event || event.pointerType !== "touch"
	}

	function onLeave() {
		isHovering.value = false
		isPressed.value = false
	}

	function onPress(event?: PointerEvent) {
		if (!event || event.button === 0) isPressed.value = true
	}

	function onRelease() {
		isPressed.value = false
	}

	/** `brief`: the navigation is instant, so the opening state ends by itself. */
	function onOpen(brief = !loadingOnOpen) {
		if (brief) open()
		else isOpening.value = true
		isHovering.value = false
		isPressed.value = false
	}

	const labels = computed(() => {
		const view = toValue(label) ?? t("ui.open")
		return {
			view,
			press: toValue(pressLabel) ?? view,
			loading: toValue(loadingLabel) ?? t("featured.loading"),
		}
	})

	const badge = useBadgePresentation({ active, state, labels })

	return { active, state, badge, onEnter, onLeave, onPress, onRelease, onOpen }
}

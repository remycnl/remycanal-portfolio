const AWAY_COUNT = 5

export function useAwayTitle(messages?: readonly string[]) {
	const { t } = useI18n()
	const originalTitle = ref("")

	function pickMessage() {
		if (messages?.length) {
			return messages[Math.floor(Math.random() * messages.length)]!
		}
		return t(`away.m${1 + Math.floor(Math.random() * AWAY_COUNT)}`)
	}

	function handleVisibilityChange() {
		if (document.hidden) {
			originalTitle.value = document.title
			document.title = pickMessage()
		} else {
			document.title = originalTitle.value
		}
	}

	onMounted(() => {
		document.addEventListener("visibilitychange", handleVisibilityChange)
	})

	onUnmounted(() => {
		document.removeEventListener("visibilitychange", handleVisibilityChange)
	})
}

export function useParisClock() {
	const time = ref("")

	const formatter = new Intl.DateTimeFormat("fr-FR", {
		timeZone: "Europe/Paris",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
	})

	let timer: ReturnType<typeof setTimeout> | undefined

	const tick = () => {
		const now = new Date()
		time.value = formatter.format(now)
		timer = setTimeout(tick, 1000 - now.getMilliseconds())
	}

	onMounted(tick)
	onUnmounted(() => clearTimeout(timer))

	return readonly(time)
}

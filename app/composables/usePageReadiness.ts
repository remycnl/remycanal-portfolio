export function usePageReadiness(): Ref<boolean> {
	const isPageReady = useState("app-loading-ready", () => false)

	if (import.meta.client && !isPageReady.value) {
		const nuxtApp = useNuxtApp()
		const markReady = () => {
			isPageReady.value = true
		}

		if (nuxtApp.isHydrating) nuxtApp.hooks.hookOnce("app:suspense:resolve", markReady)
		else onNuxtReady(markReady)
	}

	return isPageReady
}

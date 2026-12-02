let refreshTimeout: ReturnType<typeof setTimeout> | undefined
let scrollingRetryTimeout: ReturnType<typeof setTimeout> | undefined
let deferredFlushPending = false

export function useScrollRefresh() {
	function resyncAndRefresh() {
		const nuxtApp = useNuxtApp()
		;(nuxtApp as any).$lenis?.resize?.()
		;(nuxtApp as any).$ScrollTrigger?.refresh()
	}

	function isUncovering() {
		return usePageTransitionActive().value && !usePageCovered().value
	}

	function flushAfterTransition() {
		if (deferredFlushPending) return
		deferredFlushPending = true

		waitForPageTransition().then(() => {
			const run = () => {
				deferredFlushPending = false
				resyncAndRefresh()
			}

			if ("requestIdleCallback" in window) {
				window.requestIdleCallback(run, { timeout: 300 })
			} else {
				setTimeout(run, 150)
			}
		})
	}

	function runOrDefer() {
		const lenis = useLenis()
		if (lenis?.isScrolling) {
			clearTimeout(scrollingRetryTimeout)
			scrollingRetryTimeout = setTimeout(runOrDefer, 120)
			return
		}

		if (isUncovering()) flushAfterTransition()
		else resyncAndRefresh()
	}

	function refresh(debounceMs = 100) {
		if (!import.meta.client) return
		clearTimeout(refreshTimeout)
		refreshTimeout = setTimeout(runOrDefer, debounceMs)
	}

	function refreshImmediate() {
		if (!import.meta.client) return
		clearTimeout(refreshTimeout)
		runOrDefer()
	}

	return { refresh, refreshImmediate }
}

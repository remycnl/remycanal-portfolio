const COLLECTIONS = ["blog", "playground", "resume"] as const

export default defineNuxtPlugin((nuxtApp) => {
	nuxtApp.hook("app:mounted", () => {
		const lenis = useLenis()

		const schedule = (callback: () => void) => {
			if (lenis?.isScrolling) {
				setTimeout(() => schedule(callback), 250)
				return
			}

			if ("requestIdleCallback" in window) {
				window.requestIdleCallback(
					() => {
						if (lenis?.isScrolling) schedule(callback)
						else callback()
					},
					{ timeout: 3000 }
				)
			} else {
				setTimeout(callback, 400)
			}
		}

		let index = 0

		const warmNext = () => {
			const name = COLLECTIONS[index++]
			if (!name) return

			queryCollection(name)
				.first()
				.catch(() => undefined)
				.finally(() => schedule(warmNext))
		}

		schedule(warmNext)
	})
})

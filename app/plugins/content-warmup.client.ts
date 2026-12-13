const BASES: ContentBase[] = ["blog", "playground", "resume"]

export default defineNuxtPlugin((nuxtApp) => {
	nuxtApp.hook("app:mounted", () => {
		const lenis = nuxtApp.$lenis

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
			const base = BASES[index++]
			if (!base) return

			const name = collectionName(base, nuxtApp.$i18n.locale.value)

			Promise.resolve(nuxtApp.runWithContext(() => queryCollection(name).first()))
				.catch(() => undefined)
				.finally(() => schedule(warmNext))
		}

		schedule(warmNext)
	})
})

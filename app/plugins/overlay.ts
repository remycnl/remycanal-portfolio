import { loadRouteLocation } from "vue-router"
import type { RouteLocationNormalized, RouteLocationResolved } from "vue-router"
import type { OverlayState } from "@/types/overlay"

const PREFIXED_LOCALES = ["fr"]

function normalize(route: RouteLocationResolved): RouteLocationNormalized {
	return { ...route, name: route.name ?? undefined }
}

function localeOf(path: string) {
	return (
		PREFIXED_LOCALES.find(
			(code) => path === `/${code}` || path.startsWith(`/${code}/`)
		) ?? "default"
	)
}

function withLocale(path: string, locale: string) {
	const current = localeOf(path)
	const bare = current === "default" ? path : path.slice(current.length + 1) || "/"
	if (locale === "default") return bare
	return bare === "/" ? `/${locale}` : `/${locale}${bare}`
}

export default defineNuxtPlugin(async () => {
	const router = useRouter()

	const overlay = shallowReactive<OverlayState>({
		navigation: null,
		background: null,
		sheet: null,
		scroller: null,
		locked: false,
		slides: true,
		scrollY: 0,
	})

	const entry = router.resolve(useRoute().fullPath)
	const parent = entry.meta.overlay?.parent
	if (parent) {
		try {
			overlay.background = await loadRouteLocation(
				normalize(router.resolve(withLocale(parent, localeOf(entry.path))))
			)
			overlay.sheet = normalize(entry)
			overlay.locked = true
		} catch {
			overlay.background = null
		}
	}

	async function syncBackgroundLocale(to: RouteLocationNormalized) {
		const background = overlay.background
		if (!background) return

		const locale = localeOf(to.path)
		if (localeOf(background.path) === locale) return

		const target = router.resolve({
			path: withLocale(background.path, locale),
			query: background.query,
			hash: background.hash,
		})
		const next = await loadRouteLocation(normalize(target)).catch(() => null)

		if (next && overlay.sheet?.fullPath === to.fullPath) overlay.background = next
	}

	router.beforeEach((to, from) => {
		const opening =
			Boolean(to.meta.overlay) && !from.meta.overlay && from.matched.length > 0
		const closing =
			Boolean(from.meta.overlay) && overlay.background?.fullPath === to.fullPath
		const leavingOverlay = Boolean(overlay.background) && !to.meta.overlay && !closing

		const switching =
			Boolean(overlay.background) &&
			Boolean(from.meta.overlay) &&
			Boolean(to.meta.overlay)

		if (opening || closing || switching) {
			to.meta.scrollToTop = false
			to.meta.pageTransition = false
		}

		if (opening || closing) overlay.navigation = opening ? "opening" : "closing"
		else if (leavingOverlay) overlay.navigation = "page"
		else overlay.navigation = null
	})

	router.afterEach((to, from, failure) => {
		if (failure) {
			overlay.navigation = null
			return
		}

		if (to.meta.overlay) {
			if (!overlay.background && from.matched.length > 0 && !from.meta.overlay) {
				overlay.background = from
				overlay.scrollY = window.scrollY
			}

			if (overlay.background) {
				overlay.sheet = to
				overlay.slides = true
				overlay.locked = true
				void syncBackgroundLocale(to)
			}
			return
		}

		const behind = overlay.background
		if (!behind) return
		overlay.background = null

		if (from.matched.length === 0) {
			overlay.sheet = null
			overlay.locked = false
			return
		}

		if (to.fullPath === behind.fullPath) {
			overlay.slides = true
			overlay.sheet = null
			overlay.navigation = null
			scrollPageTo(overlay.scrollY)
			return
		}

		overlay.slides = false
	})

	return { provide: { overlay } }
})

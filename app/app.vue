<script setup lang="ts">
import { APP_FONT_PRELOAD_LINKS } from "@/constants/fonts"

const { t } = useI18n()
const { isRevealed } = useLoadingState()
const lenis = useLenis()
const route = useRoute()
const { overlay } = useOverlay()

const localeHead = useLocaleHead()

const isLoading = computed(() => !isRevealed.value)

const isScrollLocked = computed(() => isLoading.value || overlay.locked)

useHead(() => ({
	titleTemplate: (title) => (title ? `${title} | Rémy Canal` : t("app.defaultTitle")),

	htmlAttrs: {
		...localeHead.value.htmlAttrs,
		"data-loading": isLoading.value ? "" : undefined,
		"data-scroll-locked": isScrollLocked.value ? "" : undefined,
	},

	link: [
		{ rel: "icon", type: "image/x-icon", href: "/favicon.ico" },
		...APP_FONT_PRELOAD_LINKS,
	],
}))

useSeoMeta({
	ogSiteName: "Rémy Canal",
	themeColor: "#201e1e",
	robots: "index, follow, max-snippet:-1, max-image-preview:large",
})

useAwayTitle()

useSiteThemeSync()

if (import.meta.client) {
	watch(
		isScrollLocked,
		(locked) => {
			document.documentElement.toggleAttribute("data-scroll-locked", locked)

			if (locked) lenis?.stop()
			else lenis?.start()
		},
		{ immediate: true, flush: "sync" }
	)
}

const overlayRef = useTemplateRef("overlayRef")
const covered = usePageCovered()

if (import.meta.client) {
	useRuntimeHook(
		"i18n:beforeLocaleSwitch",
		async ({ initialSetup, oldLocale, newLocale }) => {
			if (initialSetup || oldLocale === newLocale) return
			await overlayRef.value?.cover()
		}
	)
}

function resetScrollWhileCovered() {
	if (route.meta.scrollToTop === false) return
	if (window.history.state?.scroll) return

	if (lenis) {
		lenis.scrollTo(0, { immediate: true, force: true })
	} else {
		window.scrollTo({ top: 0, left: 0, behavior: "instant" })
	}
}

const pageTransition = {
	name: "page",
	mode: "out-in" as const,
	css: false,

	onLeave(_el: Element, done: () => void) {
		const sheetOnly = overlay.navigation === "opening" || overlay.navigation === "closing"

		if (sheetOnly && !covered.value) {
			done()
			return
		}

		const finish = () => {
			if (overlay.navigation === "page") {
				overlay.sheet = null
				overlay.locked = false
				overlay.navigation = null
			}

			resetScrollWhileCovered()
			done()
		}

		if (overlayRef.value) overlayRef.value.cover(finish)
		else finish()
	},

	onEnter(_el: Element, done: () => void) {
		const reveal = () => {
			if (covered.value && overlayRef.value) overlayRef.value.reveal(done)
			else done()
		}

		if (overlay.background) void restoreScroll(overlay.scrollY).then(reveal)
		else reveal()
	},
}
</script>

<template>
	<LayoutAppLoader v-if="isLoading" :theme="route.meta.loaderTheme ?? 'dark'" />

	<NuxtRouteAnnouncer />

	<NuxtLayout>
		<NuxtPage
			:route="overlay.background ?? undefined"
			:transition="pageTransition"
			:inert="overlay.locked || undefined"
		/>
	</NuxtLayout>

	<LayoutOverlayHost />
	<LayoutScrollbar />
	<LayoutClickEffect />

	<LayoutTransitionOverlay
		ref="overlayRef"
		:base-color="route.meta.transitionBase"
		:accent-color="route.meta.transitionAccent"
		:direction="route.meta.transitionDirection"
	/>

	<AppOrientationGuard />
</template>

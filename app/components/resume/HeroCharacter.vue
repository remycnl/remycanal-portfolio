<script setup lang="ts">
import { computeHeroLayout, findStickyBlocker } from "@/utils/character/layout"
import { readResizeKey, readSmallViewportHeight } from "@/utils/character/viewport"

const NEVER = 1e9

const rootRef = useTemplateRef<HTMLDivElement>("root")
const { heroReady, pinTop, above } = useResumeCharacterState()

const { ScrollTrigger } = useGsap()

const isCovered = ref(false)

let section: HTMLElement | null = null
let coverScroll = NEVER
let fullCoverScroll = NEVER
let resizeKey = ""

let coverTrigger: ReturnType<typeof ScrollTrigger.create> | null = null
let heroTrigger: ReturnType<typeof ScrollTrigger.create> | null = null
let unsubscribeResize: (() => void) | null = null

function findSlot() {
	return (
		rootRef.value?.parentElement ??
		document.querySelector<HTMLElement>('[data-character-slot="hero"]')
	)
}

function measure() {
	const slot = findSlot()
	const hero = slot?.closest<HTMLElement>('[data-character-section="hero"]') ?? null

	if (!slot || !hero) {
		if (import.meta.dev) {
			console.warn(
				'[ResumeHeroCharacter] Il faut un parent [data-character-slot="hero"] dans une section [data-character-section="hero"].'
			)
		}

		return
	}

	section = hero

	const cv = hero.nextElementSibling
	const viewportHeight = readSmallViewportHeight()

	const layout = computeHeroLayout({
		slotOffset: slot.getBoundingClientRect().top - hero.getBoundingClientRect().top,
		sectionHeight: hero.offsetHeight,
		cvDocTop: cv ? cv.getBoundingClientRect().top + window.scrollY : NEVER,
		viewportHeight,
	})

	hero.style.setProperty("--hero-pin-top", `${layout.stickyTop.toFixed(2)}px`)

	coverScroll = cv ? layout.coverScroll : NEVER
	fullCoverScroll = cv ? layout.fullCoverScroll : NEVER

	pinTop.value = layout.charPinTop
	above.value = layout.cvAbove

	resizeKey = readResizeKey(viewportHeight)
}

onMounted(() => {
	measure()

	if (import.meta.dev && section) {
		const blocker = findStickyBlocker(section)

		if (blocker) {
			console.warn(
				"[ResumeHeroCharacter] `position: sticky` est neutralisé par l'overflow de cet ancêtre :",
				blocker,
				"→ utiliser overflow: clip ou le retirer."
			)
		}
	}

	coverTrigger = ScrollTrigger.create({
		start: () => coverScroll,
		end: "max",
		invalidateOnRefresh: true,
		onToggle: (self) => {
			isCovered.value = self.isActive
		},
	})

	heroTrigger = ScrollTrigger.create({
		start: () => fullCoverScroll,
		end: "max",
		invalidateOnRefresh: true,
		onToggle: (self) => {
			section?.toggleAttribute("data-covered", self.isActive)
		},
	})

	unsubscribeResize = useViewportResize(() => {
		if (readResizeKey() === resizeKey) {
			return
		}

		measure()

		coverTrigger?.refresh()
		heroTrigger?.refresh()
	})
})

onBeforeUnmount(() => {
	coverTrigger?.kill()
	coverTrigger = null

	heroTrigger?.kill()
	heroTrigger = null

	section?.removeAttribute("data-covered")
	section = null

	unsubscribeResize?.()
	unsubscribeResize = null

	heroReady.value = false
})
</script>

<template>
	<div ref="root" aria-hidden="true" class="hero-character">
		<ResumeCharacterScene :paused="isCovered" @ready="heroReady = true" />
	</div>
</template>

<style scoped>
.hero-character {
	position: absolute;
	inset: 0;

	pointer-events: none;
}
</style>

<script setup lang="ts">
import { computeCvPlacement, computeCvRange } from "@/utils/character/layout"
import { readResizeKey, readSafeTop } from "@/utils/character/viewport"

const NEVER = 1e9

const rootRef = useTemplateRef<HTMLDivElement>("root")
const { cvReady, pinTop, above } = useResumeCharacterState()

const { ScrollTrigger } = useGsap()

const isPaused = ref(true)

let rangeStart = NEVER
let rangeEnd = NEVER
let resizeKey = ""

let trigger: ReturnType<typeof ScrollTrigger.create> | null = null
let unsubscribeResize: (() => void) | null = null

function findSlot() {
	return (
		rootRef.value?.parentElement ??
		document.querySelector<HTMLElement>('[data-character-slot="cv"]')
	)
}

function measure() {
	const slot = findSlot()
	const strip = slot?.parentElement
	const section = slot?.closest<HTMLElement>('[data-character-section="cv"]')

	if (!slot || !strip || !section) {
		return
	}

	const placement = computeCvPlacement({
		heroCharPinTop: pinTop.value,
		heroAbove: above.value,
		safeTop: readSafeTop(),
	})

	slot.style.setProperty("--cv-pin-top", `${placement.pinTop.toFixed(2)}px`)
	slot.style.setProperty("--cv-above", `${placement.above.toFixed(2)}px`)

	const range = computeCvRange({
		cvDocTop: section.getBoundingClientRect().top + window.scrollY,
		stripHeight: strip.offsetHeight,
		slotHeight: slot.getBoundingClientRect().height,
		pinTop: placement.pinTop,
		bottomGap: Number.parseFloat(getComputedStyle(slot).marginBottom) || 0,
	})

	rangeStart = range.revealScroll
	rangeEnd = range.leaveScroll

	resizeKey = readResizeKey()
}

onMounted(() => {
	measure()

	trigger = ScrollTrigger.create({
		start: () => rangeStart,
		end: () => rangeEnd,
		invalidateOnRefresh: true,
		onToggle: (self) => {
			isPaused.value = !self.isActive
		},
	})

	unsubscribeResize = useViewportResize(() => {
		if (readResizeKey() === resizeKey) {
			return
		}

		measure()

		trigger?.refresh()
	})
})

watch([pinTop, above], () => {
	measure()

	trigger?.refresh()
})

onBeforeUnmount(() => {
	trigger?.kill()
	trigger = null

	unsubscribeResize?.()
	unsubscribeResize = null

	cvReady.value = false
})
</script>

<template>
	<div ref="root" aria-hidden="true" class="cv-character">
		<ResumeCharacterScene
			:paused="isPaused"
			body-color="var(--color-white)"
			face-color="var(--color-gray-400)"
			@ready="cvReady = true"
		/>
	</div>
</template>

<style scoped>
.cv-character {
	position: absolute;
	inset: 0;

	pointer-events: none;
}
</style>

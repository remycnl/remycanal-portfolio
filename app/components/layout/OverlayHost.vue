<script lang="ts" setup>
type SheetTheme = "black" | "white"

const { overlay } = useOverlay()

const wrapperRef = useTemplateRef<HTMLElement>("wrapperRef")
const contentRef = useTemplateRef<HTMLElement>("contentRef")

useOverlayScroll(wrapperRef, contentRef)

provide(OVERLAY_SHEET_KEY, true)

const surfaces: Record<SheetTheme, string> = {
	black: "bg-black text-white",
	white: "bg-white text-black",
}

const surface = computed(() => surfaces[overlay.sheet?.meta.overlay?.theme ?? "black"])

let trigger: HTMLElement | null = null

watch(
	() => overlay.locked,
	async (locked) => {
		if (locked) {
			trigger =
				document.activeElement instanceof HTMLElement ? document.activeElement : null
			return
		}

		await nextTick()
		if (trigger?.isConnected) trigger.focus({ preventScroll: true })
		trigger = null
	},
	{ flush: "sync" }
)

watch(
	wrapperRef,
	(element) => {
		overlay.scroller = element
		element?.focus({ preventScroll: true })
	},
	{ flush: "post" }
)

function onAfterLeave() {
	if (!overlay.sheet) {
		overlay.locked = false
		overlay.navigation = null
	}
}

function onAfterEnter() {
	if (overlay.navigation === "opening") overlay.navigation = null
}
</script>

<template>
	<Teleport to="#teleports">
		<Transition
			name="sheet"
			:css="overlay.slides"
			@after-enter="onAfterEnter"
			@after-leave="onAfterLeave"
		>
			<div
				v-if="overlay.sheet"
				ref="wrapperRef"
				data-lenis-prevent
				role="dialog"
				aria-labelledby="overlay-title"
				tabindex="-1"
				:class="[
					'no-scrollbar fixed inset-0 z-70 overflow-y-auto overscroll-contain outline-none',
					surface,
				]"
			>
				<div ref="contentRef">
					<NuxtPage :route="overlay.sheet" :transition="false" />
				</div>
			</div>
		</Transition>
	</Teleport>
</template>

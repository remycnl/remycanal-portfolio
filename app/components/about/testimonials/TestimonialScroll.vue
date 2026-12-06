<script setup lang="ts">
defineProps<{ label: string }>()

/** Fondu en haut / en bas de la zone scrollable, piloté par --fade-top et --fade-bottom. */
const FADE =
	"[mask-image:linear-gradient(to_bottom,transparent,black_var(--fade-top),black_calc(100%_-_var(--fade-bottom)),transparent)]"

const scroller = ref<HTMLElement | null>(null)
const overflow = ref(false)
const canUp = ref(false)
const canDown = ref(false)

/** Le geste de molette garde le propriétaire choisi à son début, inertie du trackpad comprise. */
const WHEEL_IDLE = 160
let wheelAt = -Infinity
let wheelOwner: HTMLElement | "page" = "page"
let wheelUsers = 0

function claimWheel(e: WheelEvent): HTMLElement | "page" {
	const el = (e.target as Element | null)?.closest<HTMLElement>("[data-scroll]")
	if (!el || el.scrollHeight <= el.clientHeight + 1) return "page"
	// Les gestes horizontaux restent au carrousel / à la page.
	if (e.deltaY === 0 || Math.abs(e.deltaX) > Math.abs(e.deltaY) * 2.5) return "page"
	const atTop = el.scrollTop <= 0
	const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1
	// Au bord dans le sens du geste, la page reprend la main.
	if ((e.deltaY < 0 && atTop) || (e.deltaY > 0 && atBottom)) return "page"
	return el
}

function trackWheel(e: WheelEvent) {
	if (e.timeStamp - wheelAt > WHEEL_IDLE) wheelOwner = claimWheel(e)
	wheelAt = e.timeStamp
}

function sync() {
	const el = scroller.value
	if (!el) return
	overflow.value = el.scrollHeight > el.clientHeight + 1
	canUp.value = el.scrollTop > 1
	canDown.value = el.scrollTop + el.clientHeight < el.scrollHeight - 1
}

function onWheel(e: WheelEvent) {
	const el = scroller.value
	if (!el || wheelOwner !== el) return
	// Empêche Lenis de prendre la main ; on absorbe aussi la fin du geste au bord.
	const atTop = el.scrollTop <= 0
	const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1
	if ((e.deltaY < 0 && atTop) || (e.deltaY > 0 && atBottom)) e.preventDefault()
	e.stopPropagation()
}

let observer: ResizeObserver | null = null

onMounted(() => {
	if (wheelUsers++ === 0)
		window.addEventListener("wheel", trackWheel, { capture: true, passive: true })

	const el = scroller.value
	if (!el) return
	sync()
	observer = new ResizeObserver(sync)
	observer.observe(el)
	for (const child of Array.from(el.children)) observer.observe(child)
})

onBeforeUnmount(() => {
	observer?.disconnect()
	if (--wheelUsers === 0) window.removeEventListener("wheel", trackWheel, { capture: true })
})
</script>

<template>
	<div class="relative flex min-h-0 flex-1 flex-col">
		<div
			ref="scroller"
			data-scroll
			class="testimonial-scroll flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
			:class="overflow && FADE"
			:style="{ '--fade-top': canUp ? '2.5rem' : '0px', '--fade-bottom': canDown ? '3.5rem' : '0px' }"
			:tabindex="overflow ? 0 : undefined"
			:aria-label="overflow ? label : undefined"
			@scroll.passive="sync"
			@wheel="onWheel"
		>
			<slot />
		</div>

		<p
			class="font-vg5000 pointer-events-none absolute right-0 bottom-0 flex items-center gap-2 text-xs transition-opacity duration-300 motion-reduce:transition-none sm:text-sm"
			:class="canDown ? 'opacity-60' : 'opacity-0'"
			aria-hidden="true"
		>
			Scroll
			<svg
				class="size-3.5 motion-safe:animate-[testimonial-hint_1.8s_ease-in-out_infinite]"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.75"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<path d="M12 5v14m-6-6 6 6 6-6" />
			</svg>
		</p>
	</div>
</template>

<style>
.testimonial-scroll {
	scrollbar-width: none;
	-ms-overflow-style: none;
}

.testimonial-scroll::-webkit-scrollbar {
	display: none;
}

@keyframes testimonial-hint {
	0%,
	100% {
		transform: translateY(0);
	}
	50% {
		transform: translateY(3px);
	}
}
</style>

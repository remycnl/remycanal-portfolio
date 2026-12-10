<template>
	<Teleport to="body">
		<div
			v-if="shown"
			ref="rootRef"
			class="fixed inset-x-0 top-0 z-9500 h-dvh overflow-hidden overscroll-contain outline-none"
			:style="rootStyle"
			role="dialog"
			aria-modal="true"
			:aria-labelledby="titleId"
			tabindex="-1"
			data-lenis-prevent
			@keydown="onKeydown"
		>
			<UiPixelReveal
				:active="revealActive"
				direction="corners"
				base-color="--color-lime"
				accent-color="--color-white"
				:in-duration="REVEAL_IN"
				:out-duration="REVEAL_OUT"
				@opened="onRevealOpened"
				@closed="onRevealClosed"
			/>

			<UiStickerPattern
				ref="stickerPatternRef"
				:srcs="stickerSrcs"
				:scale="stickerScale"
			/>

			<button
				ref="closeBtnRef"
				type="button"
				aria-keyshortcuts="Escape"
				class="group font-lineal-bold border-black-light absolute top-5 right-[max(1rem,env(safe-area-inset-right))] z-20 inline-flex h-13.5 w-13.5 items-center justify-center gap-3 rounded-lg border bg-black px-0 tracking-wide text-white uppercase transition-[padding-left,padding-right] duration-400 select-none focus-visible:shadow-[0_0_0_2px_var(--color-black-light),0_0_0_4px_var(--color-white)] focus-visible:outline-2 focus-visible:outline-transparent sm:w-auto sm:px-6 lg:right-[max(2rem,env(safe-area-inset-right))] [@media(hover:hover)_and_(pointer:fine)]:w-auto [@media(hover:hover)_and_(pointer:fine)]:px-6 [@media(hover:hover)_and_(pointer:fine)]:hover:px-10"
				@click="close"
				@pointerdown="onClosePress"
				@pointerup="onCloseRelease"
				@pointerleave="onCloseRelease"
				@pointercancel="onCloseRelease"
			>
				<span
					v-roll-hover="{ host: 'button' }"
					class="sr-only sm:not-sr-only [@media(hover:hover)_and_(pointer:fine)]:not-sr-only"
				>
					Close
				</span>

				<span
					aria-hidden="true"
					class="font-vg5000 box-fit hidden rounded-xs border border-current text-[10px] opacity-50 [--fit-x:0.7em] [--fit-y:0.5em] [@media(hover:hover)_and_(pointer:fine)]:inline-block"
				>
					Esc
				</span>

				<svg
					width="24"
					height="24"
					viewBox="0 0 18 18"
					fill="none"
					aria-hidden="true"
					class="block shrink-0 sm:hidden [@media(hover:hover)_and_(pointer:fine)]:hidden"
				>
					<circle cx="3" cy="3" r="1.7" fill="currentColor" />
					<circle cx="15" cy="3" r="1.7" fill="currentColor" />
					<circle cx="9" cy="9" r="1.7" fill="currentColor" />
					<circle cx="3" cy="15" r="1.7" fill="currentColor" />
					<circle cx="15" cy="15" r="1.7" fill="currentColor" />
				</svg>
			</button>

			<div
				ref="scrollRef"
				:inert="!interactive || undefined"
				class="no-scrollbar absolute inset-0 z-10 overflow-x-clip overflow-y-auto overscroll-contain opacity-0"
				data-scroll-area
				data-lenis-prevent
			>
				<div class="flex min-h-full flex-col pt-22 lg:h-full">
					<div class="p-edge flex min-h-0 flex-1 flex-col gap-6 max-md:pb-0! md:gap-8">
						<h2
							:id="titleId"
							class="font-lineal-black selection:text-lime shrink-0 text-[min(20vw,11rem)] leading-[0.82] font-normal tracking-[-0.035em] text-black uppercase selection:bg-black lg:text-[min(12vw,17vh)]"
						>
							<template v-for="(word, index) in words" :key="word">
								<span :class="WORD_MASK_CLASS"
									><span class="inline-block" data-rise>{{ word }}</span></span
								>
								<br v-if="index === 0" class="lg:hidden" />
								<template v-if="index < words.length - 1">{{ " " }}</template>
							</template>
						</h2>

						<AboutTestimonialsForm @close="close" @done="done = true" />
					</div>
				</div>
			</div>
		</div>
	</Teleport>
</template>

<script setup lang="ts">
import type UiStickerPattern from "@/components/ui/StickerPattern.vue"

const open = defineModel<boolean>({ default: false })

const gsap = useNuxtApp().$gsap

const REVEAL_IN = 620
const REVEAL_OUT = 420

const INTRO_DELAY = REVEAL_IN * 0.5
const STICKER_DELAY = REVEAL_IN * 0.75

const FOCUSABLE =
	'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

const WORD_MASK_CLASS = "inline-block overflow-hidden py-[0.05em] -my-[0.05em] align-top"

const stickerSrcs = [
	"/stickers/character_lime.svg",
	"/stickers/flower_lime.svg",
	"/stickers/dog_lime.svg",
	"/stickers/characterFull_lime.svg",
	"/stickers/computer_lime.svg",
]

const STICKER_CELL_MOBILE = 80
const STICKER_CELL_DESKTOP = 110
const STICKER_CELL_RATIO = 0.3

type Phase = "closed" | "opening" | "open" | "closing"
let phase: Phase = "closed"

const titleId = useId()
const shown = ref(false)
const revealActive = ref(false)
const interactive = ref(false)
const stickerScale = ref(1)

const done = ref(false)
const words = computed(() => (done.value ? ["Thank", "you"] : ["Leave", "a", "note"]))

const rootRef = useTemplateRef<HTMLElement>("rootRef")
const scrollRef = useTemplateRef<HTMLElement>("scrollRef")
const closeBtnRef = useTemplateRef<HTMLElement>("closeBtnRef")
const stickerPatternRef =
	useTemplateRef<InstanceType<typeof UiStickerPattern>>("stickerPatternRef")

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

function close() {
	open.value = false
}

function computeStickerScale() {
	const width = document.documentElement.clientWidth
	const cell = width < 640 ? STICKER_CELL_MOBILE : STICKER_CELL_DESKTOP
	return cell / (width * STICKER_CELL_RATIO)
}

const vp = reactive({ height: 0, top: 0 })
const rootStyle = computed(() =>
	vp.height ? { height: `${vp.height}px`, top: `${vp.top}px` } : undefined
)

function syncViewport() {
	const vv = window.visualViewport
	vp.height = Math.round(vv?.height ?? window.innerHeight)
	vp.top = Math.round(vv?.offsetTop ?? 0)
}

function listenViewport() {
	window.addEventListener("resize", syncViewport, { passive: true })
	window.visualViewport?.addEventListener("resize", syncViewport, { passive: true })
	window.visualViewport?.addEventListener("scroll", syncViewport, { passive: true })
}

function unlistenViewport() {
	window.removeEventListener("resize", syncViewport)
	window.visualViewport?.removeEventListener("resize", syncViewport)
	window.visualViewport?.removeEventListener("scroll", syncViewport)
}

let lockedScrollY = 0
let scrollLocked = false

function canScrollInside(target: EventTarget | null) {
	const area = (target as Element | null)?.closest?.<HTMLElement>("[data-scroll-area]")
	return !!area && area.scrollHeight > area.clientHeight
}

function preventOutsideScroll(e: Event) {
	if (!canScrollInside(e.target)) e.preventDefault()
}

function lockScroll() {
	if (scrollLocked) return
	scrollLocked = true
	lockedScrollY = window.scrollY

	const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
	document.body.style.overflow = "hidden"
	if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`

	document.addEventListener("touchmove", preventOutsideScroll, { passive: false })
	document.addEventListener("wheel", preventOutsideScroll, { passive: false })
}

function unlockScroll() {
	if (!scrollLocked) return
	scrollLocked = false

	document.removeEventListener("touchmove", preventOutsideScroll)
	document.removeEventListener("wheel", preventOutsideScroll)

	document.body.style.overflow = ""
	document.body.style.paddingRight = ""
	window.scrollTo(0, lockedScrollY)
}

let previousFocus: HTMLElement | null = null

function onWindowKeydown(e: KeyboardEvent) {
	if (e.key === "Escape" && !e.defaultPrevented) close()
}

function onKeydown(e: KeyboardEvent) {
	if (e.key !== "Tab") return

	const root = rootRef.value
	if (!root) return

	const items = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
		(el) => !el.closest("[inert]") && el.getClientRects().length > 0
	)
	const first = items[0]
	const last = items[items.length - 1]

	if (!first || !last) {
		e.preventDefault()
		root.focus()
		return
	}

	const active = document.activeElement
	if (e.shiftKey && (active === first || active === root)) {
		e.preventDefault()
		last.focus()
	} else if (!e.shiftKey && (active === last || active === root)) {
		e.preventDefault()
		first.focus()
	}
}

function focusInitial() {
	const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches
	const target = finePointer
		? scrollRef.value?.querySelector<HTMLElement>("input[name='name']")
		: null
	;(target ?? rootRef.value)?.focus({ preventScroll: true })
}

let contentTl: ReturnType<typeof gsap.timeline> | null = null
let stickerCall: ReturnType<typeof gsap.delayedCall> | null = null
let closePressed = false

function onClosePress(event: PointerEvent) {
	if (reduceMotion()) return
	closePressed = true
	gsap.to(event.currentTarget as HTMLElement, {
		scale: 0.94,
		duration: 0.12,
		ease: "power2.out",
		force3D: true,
		overwrite: "auto",
	})
}

function onCloseRelease(event: PointerEvent) {
	if (!closePressed) return
	closePressed = false
	gsap.to(event.currentTarget as HTMLElement, {
		scale: 1,
		duration: 0.45,
		ease: "elastic.out(1, 0.5)",
		overwrite: "auto",
		clearProps: "transform",
	})
}

function introContent() {
	const scroll = scrollRef.value
	if (!scroll) return

	if (reduceMotion()) {
		gsap.set(scroll, { opacity: 1 })
		return
	}

	const t = INTRO_DELAY / 1000
	const rises = scroll.querySelectorAll<HTMLElement>("[data-rise]")
	const blocks = scroll.querySelectorAll<HTMLElement>("[data-pop]")
	const btn = closeBtnRef.value

	contentTl?.kill()
	contentTl = gsap.timeline().fromTo(
		rises,
		{ yPercent: 110 },
		{
			yPercent: 0,
			duration: 1,
			ease: "power4.out",
			stagger: 0.07,
			force3D: true,
			clearProps: "transform",
		},
		t
	)

	if (btn) {
		contentTl.fromTo(
			btn,
			{ scale: 0.6, opacity: 0 },
			{
				scale: 1,
				opacity: 1,
				duration: 0.6,
				ease: "back.out(2)",
				force3D: true,
				clearProps: "transform,opacity",
			},
			t + 0.1
		)
	}

	contentTl.fromTo(
		blocks,
		{ opacity: 0, y: 18 },
		{
			opacity: 1,
			y: 0,
			duration: 0.8,
			ease: "power3.out",
			stagger: 0.06,
			force3D: true,
			clearProps: "opacity,transform",
		},
		t + 0.2
	)

	gsap.set(scroll, { opacity: 1 })
}

function depopContent(): Promise<void> {
	const scroll = scrollRef.value
	const btn = closeBtnRef.value

	contentTl?.kill()
	contentTl = null

	if (!scroll) return Promise.resolve()

	if (reduceMotion()) {
		gsap.set([scroll, btn].filter(Boolean), { opacity: 0 })
		return Promise.resolve()
	}

	return new Promise((resolve) => {
		const tl = gsap.timeline({ onComplete: resolve })

		tl.to(
			scroll,
			{
				opacity: 0,
				y: 12,
				duration: 0.25,
				ease: "power2.in",
				force3D: true,
				overwrite: "auto",
			},
			0
		)

		if (btn) {
			tl.to(
				btn,
				{ opacity: 0, scale: 0.85, duration: 0.2, ease: "power2.in", overwrite: "auto" },
				0
			)
		}
	})
}

async function openOverlay() {
	if (phase !== "closed") return
	phase = "opening"

	previousFocus =
		document.activeElement instanceof HTMLElement ? document.activeElement : null
	done.value = false

	lockScroll()
	syncViewport()
	listenViewport()
	window.addEventListener("keydown", onWindowKeydown)

	stickerScale.value = computeStickerScale()

	shown.value = true
	revealActive.value = true

	await nextTick()
	introContent()

	stickerCall?.kill()
	stickerCall = gsap.delayedCall(reduceMotion() ? 0 : STICKER_DELAY / 1000, () => {
		stickerPatternRef.value?.pop()
	})
}

async function onRevealOpened() {
	if (phase !== "opening") return
	phase = "open"
	interactive.value = true

	await nextTick()
	focusInitial()
}

async function closeOverlay() {
	if (phase === "closed" || phase === "closing") return

	phase = "closing"
	interactive.value = false

	stickerCall?.kill()
	stickerCall = null

	await Promise.all([depopContent(), stickerPatternRef.value?.depop()])

	revealActive.value = false
}

function onRevealClosed() {
	if (phase !== "closing") return
	phase = "closed"

	shown.value = false
	window.removeEventListener("keydown", onWindowKeydown)
	unlistenViewport()
	unlockScroll()

	previousFocus?.focus({ preventScroll: true })
	previousFocus = null

	if (open.value) openOverlay()
}

watch(open, (isOpen) => (isOpen ? openOverlay() : closeOverlay()))

onMounted(() => {
	if (open.value) openOverlay()
})

onBeforeUnmount(() => {
	contentTl?.kill()
	stickerCall?.kill()
	gsap.killTweensOf([closeBtnRef.value, scrollRef.value].filter(Boolean))
	window.removeEventListener("keydown", onWindowKeydown)
	unlistenViewport()
	unlockScroll()
})
</script>

<template>
	<div
		class="section-p-xy relative flex w-full items-center justify-center overflow-x-clip"
	>
		<div
			aria-hidden="true"
			class="pointer-events-none absolute inset-y-0 left-1/2 z-0 w-px -translate-x-1/2 bg-[repeating-linear-gradient(to_bottom,var(--color-gray-dark)_0_4px,transparent_4px_9px)] opacity-50"
		/>

		<NuxtLink
			v-text-reveal="{ childStagger: 0.15, theme: 'violet' }"
			:to="target"
			class="group relative z-10 inline-flex w-fit touch-manipulation flex-col items-start gap-[0.2em] text-[clamp(1.75rem,8.5vw,4.5rem)] text-black select-none [-webkit-tap-highlight-color:transparent] motion-reduce:active:opacity-60"
			@pointerenter="onEnter"
			@pointerleave="onLeave"
			@pointerdown="onPress"
			@pointerup="onRelease"
			@pointercancel="onRelease"
			@focus="onFocus"
			@blur="onLeave"
			@click.capture="onClick"
		>
			<span
				ref="leadRef"
				data-text-reveal-block
				class="font-lineal-heavy text-fit tracking-tight will-change-transform"
			>
				{{ t("home.playground.lead") }}
			</span>

			<span
				ref="rowRef"
				class="relative ml-[0.8em] flex items-center gap-[0.5em] [clip-path:inset(-0.5em_0)]"
			>
				<span
					ref="textRef"
					data-text-reveal-block
					class="font-lineal-heavy text-fit tracking-tight will-change-transform"
				>
					{{ t("home.playground.text") }}
				</span>

				<span
					ref="arrowOutRef"
					aria-hidden="true"
					class="font-lineal-heavy grid h-[1cap] shrink-0 place-items-center will-change-transform group-data-[text-reveal=idle]:opacity-0 group-data-[text-reveal=playing]:transition-opacity group-data-[text-reveal=playing]:delay-500 group-data-[text-reveal=playing]:duration-500"
				>
					<span class="font-vg5000 text-violet text-fit text-[1.25em]">→</span>
				</span>

				<span
					aria-hidden="true"
					class="font-lineal-heavy pointer-events-none absolute top-0 left-0 h-[1cap]"
				>
					<span
						ref="bounceRef"
						class="grid h-full place-items-center will-change-transform"
					>
						<span
							ref="arrowInRef"
							class="font-vg5000 text-violet text-fit invisible text-[1.25em] will-change-transform"
						>
							→
						</span>
					</span>
				</span>
			</span>
		</NuxtLink>
	</div>
</template>

<script setup lang="ts">
type Tl = gsap.core.Timeline

const { t } = useI18n()
const localePath = useLocalePath()

const target = localePath("/playground")

const leadRef = ref<HTMLElement | null>(null)
const rowRef = ref<HTMLElement | null>(null)
const textRef = ref<HTMLElement | null>(null)
const arrowOutRef = ref<HTMLElement | null>(null)
const arrowInRef = ref<HTMLElement | null>(null)
const bounceRef = ref<HTMLElement | null>(null)

const { useGsapContext } = useGsap()

let enter: (() => void) | null = null
let leave: (() => void) | null = null
let press: (() => void) | null = null
let release: (() => void) | null = null
let click: ((go: () => void) => boolean) | null = null

useGsapContext(({ gsap }) => {
	const lead = leadRef.value
	const row = rowRef.value
	const text = textRef.value
	const arrowOut = arrowOutRef.value
	const arrowIn = arrowInRef.value
	const bounceEl = bounceRef.value
	if (!lead || !row || !text || !arrowOut || !arrowIn || !bounceEl) return
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

	const link = row.parentElement as HTMLElement
	const isIdle = () => link.dataset.textReveal === "idle"

	const violet = getComputedStyle(arrowIn).color
	const ink = getComputedStyle(text).color
	const gap = () => parseFloat(getComputedStyle(row).columnGap) || 0
	const shift = () => arrowOut.offsetWidth + gap()
	const leadShift = () => parseFloat(getComputedStyle(lead).fontSize) * 0.25

	let hovered = false
	let pressed = false
	let clicked = false
	let bounce: Tl | null = null
	let navCall: ReturnType<typeof gsap.delayedCall> | null = null

	gsap.set(arrowIn, { xPercent: -200, autoAlpha: 1 })
	gsap.set(row, { transformOrigin: "0% 50%" })

	const toViolet = () =>
		gsap.to(text, {
			color: violet,
			duration: 0.25,
			ease: "power2.out",
			overwrite: "auto",
		})

	const toInk = () =>
		gsap.to(text, { color: ink, duration: 0.3, ease: "power2.out", overwrite: "auto" })

	const stopBounce = () => {
		bounce?.kill()
		bounce = null
	}

	const startBounce = () => {
		stopBounce()
		bounce = gsap
			.timeline({ repeat: -1, yoyo: true })
			.to(bounceEl, { x: gap() * 0.3, duration: 0.65, ease: "sine.inOut" })
	}

	enter = () => {
		if (hovered || clicked || isIdle()) return
		hovered = true

		gsap.to(arrowOut, { xPercent: 200, duration: 0.5, ease: "expo.out", overwrite: true })
		gsap.to(text, {
			x: shift,
			duration: 0.9,
			delay: 0.04,
			ease: "expo.out",
			overwrite: true,
		})
		gsap.to(lead, {
			x: leadShift,
			duration: 0.9,
			delay: 0.1,
			ease: "expo.out",
			overwrite: true,
		})
		gsap.to(arrowIn, {
			xPercent: 0,
			duration: 0.9,
			delay: 0.08,
			ease: "back.out(1.2)",
			overwrite: true,
			onComplete: () => {
				if (hovered && !pressed && !clicked) startBounce()
			},
		})
	}

	release = () => {
		if (!pressed || clicked) return
		pressed = false
		toInk()

		gsap.to(row, { scale: 1, duration: 0.55, ease: "back.out(1.4)", overwrite: true })
		gsap.to(bounceEl, {
			x: 0,
			duration: 0.3,
			ease: "power2.out",
			overwrite: true,
			onComplete: () => {
				if (hovered && !pressed && !clicked) startBounce()
			},
		})
	}

	leave = () => {
		if (clicked) return
		release?.()
		if (!hovered) return
		hovered = false
		stopBounce()

		gsap.to(bounceEl, { x: 0, duration: 0.25, ease: "power3.out", overwrite: true })
		gsap.to(arrowIn, {
			xPercent: -200,
			duration: 0.55,
			ease: "expo.out",
			overwrite: true,
		})
		gsap.to(text, {
			x: 0,
			color: ink,
			duration: 0.9,
			delay: 0.04,
			ease: "expo.out",
			overwrite: true,
		})
		gsap.to(lead, { x: 0, duration: 0.9, delay: 0.04, ease: "expo.out", overwrite: true })
		gsap.to(arrowOut, {
			xPercent: 0,
			duration: 1,
			delay: 0.1,
			ease: "back.out(1.4)",
			overwrite: true,
		})
	}

	press = () => {
		if (clicked || isIdle()) return
		pressed = true
		stopBounce()
		toViolet()

		gsap.to(row, { scale: 0.96, duration: 0.25, ease: "power3.out", overwrite: true })
		gsap.to(bounceEl, {
			x: gap() * 0.2,
			duration: 0.25,
			ease: "power3.out",
			overwrite: true,
		})
	}

	click = (go) => {
		if (clicked) return false
		enter?.()
		clicked = true
		pressed = false
		stopBounce()
		toViolet()

		gsap.killTweensOf([row, bounceEl])
		gsap
			.timeline()
			.to(row, { scale: 0.96, duration: 0.14, ease: "power2.out" })
			.to(row, { scale: 1, duration: 0.45, ease: "back.out(1.6)" })
		gsap.to(bounceEl, { x: gap() * 0.2, duration: 0.45, ease: "power3.out" })

		navCall = gsap.delayedCall(0.5, go)
		return true
	}

	return () => {
		stopBounce()
		navCall?.kill()
		gsap.killTweensOf([row, arrowIn, arrowOut, bounceEl, text, lead])
		enter = leave = press = release = click = null
	}
})

function onEnter(e: PointerEvent) {
	if (e.pointerType !== "touch") enter?.()
}

function onFocus(e: FocusEvent) {
	if ((e.target as HTMLElement).matches(":focus-visible")) enter?.()
}

function onLeave() {
	leave?.()
}

function onPress(e: PointerEvent) {
	if (e.button === 0) press?.()
}

function onRelease() {
	release?.()
}

function onClick(e: MouseEvent) {
	if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
		release?.()
		return
	}
	if (click?.(() => navigateTo(target))) {
		e.preventDefault()
		e.stopImmediatePropagation()
	}
}
</script>

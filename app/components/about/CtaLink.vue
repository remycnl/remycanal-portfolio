<template>
	<NuxtLink
		v-text-reveal="{ childStagger: 0.15, theme: 'lime' }"
		:to="to"
		:data-align="align"
		class="group relative inline-flex w-fit max-w-full touch-manipulation flex-col items-start gap-(--cta-line-gap,0.35em) select-none [-webkit-tap-highlight-color:transparent] data-[align=right]:items-end motion-reduce:active:opacity-60"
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
			class="font-lineal-heavy text-fit ml-(--cta-step,1.4em) tracking-tight will-change-transform group-data-[align=right]:mr-(--cta-step,1.4em) group-data-[align=right]:ml-0"
		>
			<UiOutlineText
				:text="lead"
				:active="false"
				font-class="font-lineal-heavy tracking-tight"
			/>
		</span>

		<span
			ref="rowRef"
			class="relative flex items-center gap-[0.5em] [clip-path:inset(-0.5em_0)]"
		>
			<span
				ref="textRef"
				data-text-reveal-block
				class="font-lineal-heavy text-fit motion-reduce:group-hover:text-lime motion-reduce:group-focus-visible:text-lime tracking-tight will-change-transform"
			>
				{{ text }}
			</span>

			<span
				ref="arrowOutRef"
				aria-hidden="true"
				class="font-lineal-heavy grid h-[1cap] shrink-0 place-items-center will-change-transform group-data-[text-reveal=idle]:opacity-0 group-data-[text-reveal=playing]:transition-opacity group-data-[text-reveal=playing]:delay-500 group-data-[text-reveal=playing]:duration-500"
			>
				<span class="font-vg5000 text-lime text-fit text-[1.25em]">→</span>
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
						class="font-vg5000 text-lime text-fit invisible text-[1.25em] will-change-transform"
					>
						→
					</span>
				</span>
			</span>
		</span>
	</NuxtLink>
</template>

<script setup lang="ts">
type Timeline = gsap.core.Timeline
type Tween = gsap.core.Tween

interface Handlers {
	enter: () => void
	leave: () => void
	press: () => void
	release: () => void
	click: (go: () => void) => boolean
}

const props = defineProps<{
	to: string
	/** Ligne d'intro en outline */
	lead: string
	/** Ligne cliquable en texte plein */
	text: string
	/** `left` (défaut) : le CTA dépasse à gauche de l'intro. `right` : à droite. */
	align?: "left" | "right"
}>()

const leadRef = ref<HTMLElement | null>(null)
const rowRef = ref<HTMLElement | null>(null)
const textRef = ref<HTMLElement | null>(null)
const arrowOutRef = ref<HTMLElement | null>(null)
const arrowInRef = ref<HTMLElement | null>(null)
const bounceRef = ref<HTMLElement | null>(null)

const { useGsapContext } = useGsap()

let handlers: Handlers | null = null

function toRgb(css: string): string {
	const ctx = document
		.createElement("canvas")
		.getContext("2d", { willReadFrequently: true })
	if (!ctx) return css
	ctx.fillStyle = css
	ctx.fillRect(0, 0, 1, 1)
	const { data } = ctx.getImageData(0, 0, 1, 1)
	return `rgb(${data[0]}, ${data[1]}, ${data[2]})`
}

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

	const gap = () => parseFloat(getComputedStyle(row).columnGap) || 0
	const shift = () => arrowOut.offsetWidth + gap()
	const leadShift = () => parseFloat(getComputedStyle(lead).fontSize) * 0.25

	const move = (target: gsap.TweenTarget, vars: gsap.TweenVars) =>
		gsap.to(target, { overwrite: true, ease: "expo.out", ...vars })

	const inkCss = getComputedStyle(text).color
	const accentCss = getComputedStyle(arrowIn).color
	const mix = gsap.utils.interpolate(toRgb(inkCss), toRgb(accentCss))
	const tint = { p: 0 }
	let tintTween: Tween | null = null

	const paint = () => {
		text.style.color = tint.p <= 0 ? inkCss : tint.p >= 1 ? accentCss : mix(tint.p)
	}

	const tintTo = (p: number, duration: number, delay = 0, ease = "expo.out") => {
		tintTween?.kill()
		paint()
		tintTween = gsap.to(tint, { p, duration, delay, ease, onUpdate: paint })
	}

	let hovered = false
	let pressed = false
	let clicked = false
	let bounce: Timeline | null = null
	let navCall: ReturnType<typeof gsap.delayedCall> | null = null

	gsap.set(arrowIn, { xPercent: -200, autoAlpha: 1 })
	gsap.set(row, {
		transformOrigin: props.align === "right" ? "100% 50%" : "0% 50%",
	})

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

	const enter = () => {
		if (hovered || clicked || isIdle()) return
		hovered = true

		move(arrowOut, { xPercent: 200, duration: 0.5 })
		move(text, { x: shift, duration: 0.9, delay: 0.04 })
		tintTo(1, 0.9, 0.04)
		move(lead, { x: leadShift, duration: 0.9, delay: 0.1 })
		move(arrowIn, {
			xPercent: 0,
			duration: 0.9,
			delay: 0.08,
			ease: "back.out(1.2)",
			onComplete: () => {
				if (hovered && !pressed && !clicked) startBounce()
			},
		})
	}

	const release = () => {
		if (!pressed || clicked) return
		pressed = false

		tintTo(hovered ? 1 : 0, 0.3, 0, "power2.out")
		move(row, { scale: 1, duration: 0.55, ease: "back.out(1.4)" })
		move(bounceEl, {
			x: 0,
			duration: 0.3,
			ease: "power2.out",
			onComplete: () => {
				if (hovered && !pressed && !clicked) startBounce()
			},
		})
	}

	const leave = () => {
		if (clicked) return
		release()
		if (!hovered) return
		hovered = false
		stopBounce()

		move(bounceEl, { x: 0, duration: 0.25, ease: "power3.out" })
		move(arrowIn, { xPercent: -200, duration: 0.55 })
		move(text, { x: 0, duration: 0.9, delay: 0.04 })
		tintTo(0, 0.9, 0.04)
		move(lead, { x: 0, duration: 0.9, delay: 0.04 })
		move(arrowOut, { xPercent: 0, duration: 1, delay: 0.1, ease: "back.out(1.4)" })
	}

	const press = () => {
		if (clicked || isIdle()) return
		pressed = true
		stopBounce()

		tintTo(1, 0.25, 0, "power2.out")
		move(row, { scale: 0.96, duration: 0.25, ease: "power3.out" })
		move(bounceEl, { x: gap() * 0.2, duration: 0.25, ease: "power3.out" })
	}

	const click = (go: () => void) => {
		if (clicked) return false
		enter()
		clicked = true
		pressed = false
		stopBounce()

		tintTo(1, 0.25, 0, "power2.out")
		gsap.killTweensOf([row, bounceEl])
		gsap
			.timeline()
			.to(row, { scale: 0.96, duration: 0.14, ease: "power2.out" })
			.to(row, { scale: 1, duration: 0.45, ease: "back.out(1.6)" })
		move(bounceEl, { x: gap() * 0.2, duration: 0.45, ease: "power3.out" })

		navCall = gsap.delayedCall(0.5, go)
		return true
	}

	handlers = { enter, leave, press, release, click }

	return () => {
		handlers = null
		stopBounce()
		tintTween?.kill()
		navCall?.kill()
		gsap.killTweensOf([row, arrowIn, arrowOut, bounceEl, text, lead])
	}
})

function onEnter(e: PointerEvent) {
	if (e.pointerType !== "touch") handlers?.enter()
}

function onFocus(e: FocusEvent) {
	if ((e.target as HTMLElement).matches(":focus-visible")) handlers?.enter()
}

function onLeave() {
	handlers?.leave()
}

function onPress(e: PointerEvent) {
	if (e.button === 0) handlers?.press()
}

function onRelease() {
	handlers?.release()
}

function onClick(e: MouseEvent) {
	if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
		handlers?.release()
		return
	}
	if (handlers?.click(() => navigateTo(props.to))) {
		e.preventDefault()
		e.stopImmediatePropagation()
	}
}
</script>

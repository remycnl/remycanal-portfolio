type Variant = "pop" | "soft"

interface Phase {
	scale: number
	duration: number
	fadeDuration: number
	fadeDelay: number
	stagger: number
	ease: string
	fadeEase: string
}

const ITEMS = "[data-motion]"
const ENTER_ITEMS = '[data-motion]:not([data-motion="self"])'

const WILL_CHANGE = "transform, opacity"
const CLEAR_PROPS = "opacity,transform,willChange"

/**
 * pop  → `data-motion` (default, the form): scale only, springy and punchy.
 * soft → `data-motion="soft"` (plain texts / buttons) and `data-motion="self"`
 *        (items driven by v-text-reveal, only animated on leave): fade + barely-there scale.
 *
 * No translate anywhere. Keep each scale tween at least as long as its fade.
 */
const PRESETS: Record<Variant, { enter: Phase; leave: Phase }> = {
	pop: {
		enter: {
			scale: 0.6,
			duration: 0.7,
			fadeDuration: 0.28,
			fadeDelay: 0,
			stagger: 0.055,
			ease: "back.out(1.5)",
			fadeEase: "power2.out",
		},
		leave: {
			scale: 0.8,
			duration: 0.32,
			fadeDuration: 0.22,
			fadeDelay: 0.1,
			stagger: 0.03,
			ease: "back.in(2)",
			fadeEase: "power2.in",
		},
	},
	soft: {
		enter: {
			scale: 0.94,
			duration: 0.6,
			fadeDuration: 0.4,
			fadeDelay: 0,
			stagger: 0.07,
			ease: "power3.out",
			fadeEase: "power2.out",
		},
		leave: {
			scale: 0.97,
			duration: 0.25,
			fadeDuration: 0.25,
			fadeDelay: 0,
			stagger: 0.03,
			ease: "power2.in",
			fadeEase: "power1.in",
		},
	},
}

export function useStaggerSwap() {
	const { gsap } = useGsap()

	type Timeline = ReturnType<typeof gsap.timeline>

	const timelines = new WeakMap<Element, Timeline>()

	const prefersReducedMotion = () =>
		window.matchMedia("(prefers-reduced-motion: reduce)").matches

	const itemsOf = (el: Element, selector: string) =>
		Array.from(el.querySelectorAll<HTMLElement>(selector))

	const delayOf = (item: HTMLElement) => Number(item.dataset.motionDelay ?? 0)

	const variantOf = (item: HTMLElement): Variant =>
		item.dataset.motion === "soft" || item.dataset.motion === "self" ? "soft" : "pop"

	function stop(el: Element) {
		timelines.get(el)?.kill()
		timelines.delete(el)
	}

	function start(el: Element, onComplete: () => void) {
		stop(el)

		const timeline = gsap.timeline({ onComplete })
		timelines.set(el, timeline)

		return timeline
	}

	function onLeave(el: Element, done: () => void) {
		const items = itemsOf(el, ITEMS)

		if (prefersReducedMotion() || !items.length) {
			done()
			return
		}

		const timeline = start(el, done)

		gsap.set(items, {
			willChange: WILL_CHANGE,
			force3D: true,
		})

		items.forEach((item, index) => {
			const variant = variantOf(item)
			const { scale, duration, fadeDuration, fadeDelay, stagger, ease, fadeEase } =
				PRESETS[variant].leave

			const rank = variant === "pop" ? items.length - 1 - index : index
			const at = rank * stagger

			timeline
				.to(
					item,
					{
						opacity: 0,
						duration: fadeDuration,
						ease: fadeEase,
					},
					at + fadeDelay
				)
				.to(
					item,
					{
						scale,
						duration,
						ease,
						force3D: true,
					},
					at
				)
		})
	}

	function onEnter(el: Element, done: () => void) {
		const items = itemsOf(el, ENTER_ITEMS)

		if (prefersReducedMotion() || !items.length) {
			done()
			return
		}

		const timeline = start(el, () => {
			gsap.set(items, { clearProps: CLEAR_PROPS })
			done()
		})

		items.forEach((item, index) => {
			const { scale, duration, fadeDuration, fadeDelay, stagger, ease, fadeEase } =
				PRESETS[variantOf(item)].enter

			const at = index * stagger + delayOf(item)

			gsap.set(item, {
				opacity: 0,
				scale,
				willChange: WILL_CHANGE,
				force3D: true,
			})

			timeline
				.to(
					item,
					{
						opacity: 1,
						duration: fadeDuration,
						ease: fadeEase,
					},
					at + fadeDelay
				)
				.to(
					item,
					{
						scale: 1,
						duration,
						ease,
						force3D: true,
					},
					at
				)
		})
	}

	function onCancel(el: Element) {
		stop(el)

		gsap.set(itemsOf(el, ITEMS), {
			clearProps: CLEAR_PROPS,
		})
	}

	return {
		onEnter,
		onLeave,
		onCancel,
	}
}

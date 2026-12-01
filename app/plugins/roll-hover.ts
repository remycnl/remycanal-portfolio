import type { Directive } from "vue"

export interface RollHoverOptions {
	/** Durée en secondes. Par défaut 0.55. */
	duration?: number
	/** Easing GSAP (ex. `"back.out(1.2)"`, `"power3.out"`) ou CSS (`"cubic-bezier(...)"`, `"ease-out"`). Par défaut `"back.out(1.2)"`. */
	ease?: string
	/**
	 * Sélecteur de l'ancêtre dont le survol déclenche le roll (ex. `"a"`, `"button"`).
	 * Par défaut, c'est l'élément lui-même : utile quand le label n'est qu'une partie d'un bouton.
	 */
	host?: string
}

const DEFAULT_OVERSHOOT = 1.2
const EASE_POINTS = 48

const backOut = (s: number) => (t: number) => {
	const p = t - 1
	return p * p * ((s + 1) * p + s) + 1
}

function toLinear(fn: (t: number) => number): string {
	const pts: string[] = []
	for (let i = 0; i <= EASE_POINTS; i++) {
		pts.push(String(Math.round(fn(i / EASE_POINTS) * 10000) / 10000))
	}
	return `linear(${pts.join(",")})`
}

const SUPPORTS_LINEAR =
	typeof CSS !== "undefined" && CSS.supports("animation-timing-function", "linear(0,1)")
const CSS_EASE = /^(ease|cubic-bezier|steps|linear)/
const easeCache = new Map<string, string>()

function resolveEase(
	ease: string,
	gsap: { parseEase: (e: string) => ((t: number) => number) | undefined }
) {
	const value = ease.trim()
	if (CSS_EASE.test(value)) return value
	if (!SUPPORTS_LINEAR) return null

	const cached = easeCache.get(value)
	if (cached) return cached

	const fn = gsap.parseEase(value)
	if (typeof fn !== "function") return null

	const css = toLinear(fn)
	easeCache.set(value, css)
	return css
}

const ROLL_CSS = `
[data-roll-hover]{
	--roll-bleed:.4em;
	--roll-duration:.55s;
	--roll-ease:cubic-bezier(.34,1.3,.64,1);
	position:relative;
	display:inline-grid;
	vertical-align:top;
	white-space:nowrap;
	clip-path:inset(calc(-1 * var(--roll-bleed)) -.05em);
}
[data-roll-hover]>[data-roll-row],
[data-roll-hover]::before{
	display:block;
	grid-area:1/1;
	padding-block:var(--roll-bleed);
	margin-block:calc(-1 * var(--roll-bleed));
	text-box:inherit;
}
[data-roll-hover]::before{
	content:attr(data-roll-text);
	content:attr(data-roll-text) / "";
	transform:translateY(-100%);
}
[data-roll-active]>[data-roll-row]{
	animation:roll-out var(--roll-duration) var(--roll-ease) forwards;
}
[data-roll-active]::before{
	animation:roll-in var(--roll-duration) var(--roll-ease) forwards;
}
@keyframes roll-out{to{transform:translateY(100%)}}
@keyframes roll-in{from{transform:translateY(-100%)}to{transform:translateY(0)}}
@supports (animation-timing-function:linear(0,1)){
	[data-roll-hover]{--roll-ease:${toLinear(backOut(DEFAULT_OVERSHOOT))}}
}
@media (prefers-reduced-motion:reduce){[data-roll-hover]{--roll-duration:0s}}
`

const ACTIVE_ATTR = "data-roll-active"

const cleanups = new WeakMap<HTMLElement, () => void>()

const ROW_SELECTOR = ":scope > [data-roll-row]"

function wrapContent(el: HTMLElement) {
	const row = document.createElement("span")
	row.dataset.rollRow = ""
	row.append(...Array.from(el.childNodes))
	el.append(row)
	return row
}

function syncText(el: HTMLElement, row: HTMLElement) {
	el.dataset.rollText = row.textContent?.trim() ?? ""
}

export default defineNuxtPlugin({
	name: "roll-hover",
	setup(nuxtApp) {
		useHead({ style: [{ key: "roll-hover", textContent: ROLL_CSS }] })

		const rollHover: Directive<HTMLElement, RollHoverOptions | undefined> = {
			getSSRProps: () => ({}),

			mounted(el, binding) {
				if (!import.meta.client || cleanups.has(el)) return
				if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return

				const text = el.textContent?.trim() ?? ""
				if (!text) return

				const options = binding.value ?? {}

				if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
					const { duration, ease } = options
					if (duration !== undefined)
						el.style.setProperty("--roll-duration", `${duration}s`)
					if (ease) {
						const css = resolveEase(
							ease,
							nuxtApp.$gsap as Parameters<typeof resolveEase>[1]
						)
						if (css) el.style.setProperty("--roll-ease", css)
					}
				}

				const row = wrapContent(el)
				syncText(el, row)
				el.dataset.rollHover = ""

				const host = (options.host ? el.closest<HTMLElement>(options.host) : null) ?? el

				let hovering = false
				let finished = false

				const deactivate = () => {
					finished = false
					el.removeAttribute(ACTIVE_ATTR)
				}

				const onEnter = () => {
					hovering = true
					if (!el.hasAttribute(ACTIVE_ATTR)) el.setAttribute(ACTIVE_ATTR, "")
				}

				const onLeave = () => {
					hovering = false
					if (finished || !el.hasAttribute(ACTIVE_ATTR)) deactivate()
				}

				const isRow = (e: AnimationEvent) =>
					e.target instanceof HTMLElement && e.target.dataset.rollRow !== undefined

				const onEnd = (e: AnimationEvent) => {
					if (!isRow(e)) return
					finished = true
					if (!hovering) deactivate()
				}

				const onCancel = (e: AnimationEvent) => {
					if (!isRow(e)) return
					deactivate()
				}

				host.addEventListener("mouseenter", onEnter)
				host.addEventListener("mouseleave", onLeave)
				el.addEventListener("animationend", onEnd)
				el.addEventListener("animationcancel", onCancel)

				cleanups.set(el, () => {
					host.removeEventListener("mouseenter", onEnter)
					host.removeEventListener("mouseleave", onLeave)
					el.removeEventListener("animationend", onEnd)
					el.removeEventListener("animationcancel", onCancel)
				})
			},

			updated(el) {
				if (!import.meta.client || !el.hasAttribute("data-roll-hover")) return
				const row = el.querySelector<HTMLElement>(ROW_SELECTOR) ?? wrapContent(el)
				syncText(el, row)
			},

			unmounted(el) {
				if (!import.meta.client) return
				cleanups.get(el)?.()
				cleanups.delete(el)
			},
		}

		nuxtApp.vueApp.directive("roll-hover", rollHover)
	},
})

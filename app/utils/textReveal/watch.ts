import type { Watch } from "./types"

const watches = new Map<HTMLElement, Watch>()
let viewportWidth = 0
let resizeObserver: ResizeObserver | undefined

function onWindowResize() {
	if (window.innerWidth === viewportWidth) return

	viewportWidth = window.innerWidth
	for (const { onChange } of [...watches.values()]) onChange()
}

function getResizeObserver() {
	resizeObserver ??= new ResizeObserver((entries) => {
		for (const entry of entries) {
			const watch = watches.get(entry.target as HTMLElement)
			if (!watch) continue

			const next = `${entry.contentRect.width}x${entry.contentRect.height}`

			if (watch.box === undefined) watch.box = next
			else if (watch.box !== next) watch.onChange()
		}
	})

	return resizeObserver
}

export function watchChanges(el: HTMLElement, onChange: () => void, signal: AbortSignal) {
	if (signal.aborted) return

	if (!watches.size) {
		viewportWidth = window.innerWidth
		window.addEventListener("resize", onWindowResize)
	}

	watches.set(el, { onChange, box: undefined })

	if (typeof ResizeObserver !== "undefined") getResizeObserver().observe(el)

	const mutations =
		typeof MutationObserver !== "undefined"
			? new MutationObserver(() => onChange())
			: undefined

	mutations?.observe(el, { childList: true, characterData: true, subtree: true })

	signal.addEventListener(
		"abort",
		() => {
			watches.delete(el)
			resizeObserver?.unobserve(el)
			mutations?.disconnect()
			if (!watches.size) window.removeEventListener("resize", onWindowResize)
		},
		{ once: true }
	)
}

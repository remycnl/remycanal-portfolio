export function readSmallViewportHeight(): number {
	const probe = document.createElement("div")

	probe.style.cssText =
		"position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none"

	document.body.appendChild(probe)

	const height = probe.offsetHeight

	probe.remove()

	return height > 0 ? height : window.innerHeight
}

export function readResizeKey(smallViewportHeight = readSmallViewportHeight()): string {
	return `${window.innerWidth}x${smallViewportHeight}`
}

export function readSafeTop(gap = 12): number {
	const header = document.querySelector("header")

	if (!header) {
		return 0
	}

	const { position } = getComputedStyle(header)

	if (position !== "fixed" && position !== "sticky") {
		return 0
	}

	return header.getBoundingClientRect().bottom + gap
}

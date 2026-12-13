export function scrollPageTo(top: number) {
	const reached = () => Math.abs(window.scrollY - top) <= 1
	if (reached()) return true
	window.scrollTo({ top, left: 0, behavior: "instant" })
	return reached()
}

export function restoreScroll(top: number, timeout = 800) {
	const deadline = performance.now() + timeout

	return new Promise<void>((resolve) => {
		const attempt = () => {
			if (scrollPageTo(top) || performance.now() >= deadline) resolve()
			else requestAnimationFrame(attempt)
		}

		requestAnimationFrame(attempt)
	})
}

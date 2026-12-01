export function whenInView(el: Element, rootMargin = "0px 0px -15% 0px"): Promise<void> {
	return new Promise((resolve) => {
		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return
				observer.disconnect()
				resolve()
			},
			{ rootMargin }
		)
		observer.observe(el)
	})
}

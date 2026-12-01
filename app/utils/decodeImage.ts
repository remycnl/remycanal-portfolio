export function decodeImage(
	img: HTMLImageElement | null | undefined,
	timeout = 4000
): Promise<void> {
	if (!img) return Promise.resolve()

	if (!img.complete && img.loading === "lazy") img.loading = "eager"

	return new Promise((resolve) => {
		let settled = false

		const finish = () => {
			if (settled) return
			settled = true
			clearTimeout(timer)
			img.removeEventListener("load", decode)
			img.removeEventListener("error", finish)
			resolve()
		}

		const decode = () => {
			if (typeof img.decode !== "function") return finish()
			img
				.decode()
				.catch(() => {})
				.finally(finish)
		}

		const timer = setTimeout(finish, timeout)

		img.addEventListener("error", finish)
		if (img.complete) decode()
		else img.addEventListener("load", decode, { once: true })
	})
}

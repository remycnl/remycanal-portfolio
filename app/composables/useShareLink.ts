type ShareStatus = "idle" | "copied" | "failed"

const FEEDBACK_DURATION = 2000

export function useShareLink() {
	const native = shallowRef(false)
	const status = shallowRef<ShareStatus>("idle")
	let timer: ReturnType<typeof setTimeout> | undefined

	function report(next: ShareStatus) {
		clearTimeout(timer)
		status.value = next
		timer = setTimeout(() => {
			status.value = "idle"
		}, FEEDBACK_DURATION)
	}

	async function share(title: string) {
		const url = window.location.origin + window.location.pathname

		if (native.value) {
			try {
				await navigator.share({ title, url })
				return
			} catch (error) {
				if (error instanceof DOMException && error.name === "AbortError") return
			}
		}

		try {
			await navigator.clipboard.writeText(url)
			report("copied")
		} catch {
			report("failed")
		}
	}

	onMounted(() => {
		native.value =
			matchMedia("(pointer: coarse)").matches && typeof navigator.share === "function"
	})

	onBeforeUnmount(() => clearTimeout(timer))

	return { native, status, share }
}

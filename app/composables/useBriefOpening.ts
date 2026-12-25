export function useBriefOpening(duration = 900) {
	const opening = shallowRef(false)
	let timer: ReturnType<typeof setTimeout> | undefined

	function open() {
		clearTimeout(timer)
		opening.value = true
		timer = setTimeout(() => {
			opening.value = false
		}, duration)
	}

	onScopeDispose(() => clearTimeout(timer))

	return { opening, open }
}

import type Lenis from "lenis"

export function useLenis(): Lenis {
	const { $lenis } = useNuxtApp()
	return $lenis
}

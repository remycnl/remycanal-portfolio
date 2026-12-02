import type { ResponsivePixelWipeDirection } from "@/types/pixel-wipe"

export {}

declare module "vue-router" {
	interface RouteMeta {
		transitionBase?: string
		transitionAccent?: string
		transitionDirection?: ResponsivePixelWipeDirection
		loaderTheme?: "light" | "dark"
	}
}

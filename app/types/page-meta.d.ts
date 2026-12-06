declare module "#app" {
	interface PageMeta {
		footerTheme?: import("@/types/theme").SiteTheme
		/** Colour theme for the pointer click effect, independent from the footer. */
		clickEffectTheme?: import("@/types/theme").ClickEffectTheme
		transitionBase?: string
		transitionAccent?: string
		transitionDirection?: import("@/types/pixel-wipe").ResponsivePixelWipeDirection
		loaderTheme?: "light" | "dark"
		/** A page displayed as a sheet over its collection when opened from a card. */
		overlay?: {
			/** Surface of the sheet and colours of its close button. */
			theme: "black" | "white"
			/** The section the page belongs to: where "Close" leads when it is reached directly. */
			parent: string
		}
	}
}

export {}

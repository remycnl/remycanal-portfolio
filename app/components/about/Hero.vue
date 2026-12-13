<template>
	<section class="relative min-h-svh text-white">
		<LazyAboutLanyardBadge v-if="!pageTransitionActive" class="z-1" :data="myBadgeData" />
		<NuxtImg
			src="/logos/R-black-light.svg"
			alt=""
			aria-hidden="true"
			decoding="async"
			class="pointer-events-none absolute top-0 right-0 hidden w-[clamp(22rem,55vw,75rem)] translate-x-[25%] translate-y-[-20%] select-none md:block"
		/>
		<div
			class="p-edge pointer-events-none absolute inset-x-0 bottom-0 z-0 select-none"
			aria-hidden="true"
		>
			<p
				class="font-lineal-heavy text-black-light text-[clamp(4.5rem,14vw,15rem)] leading-[0.76] whitespace-nowrap uppercase"
			>
				{{ t("about.hero.flipLine1") }}
				<br />
				{{ t("about.hero.flipLine2") }}
			</p>
		</div>
		<div
			class="p-edge pointer-events-none absolute top-25 left-0 flex items-center lg:inset-0"
		>
			<h1 v-text-reveal="{ immediate: true, theme: 'lime' }" class="pointer-events-auto">
				{{ t("about.hero.greeting") }}
				<br />
				{{ t("about.hero.title") }}
			</h1>
		</div>
	</section>
</template>

<script lang="ts" setup>
import type { BadgeData } from "@/types/badge"
import { CONTACT_EMAIL } from "@/constants/contact"
import { readThemeColor, withAlpha } from "@/utils/theme/readThemeColor"

const { t } = useI18n()
const pageTransitionActive = usePageTransitionActive()

if (import.meta.client) {
	void import("@/components/about/LanyardBadge.client.vue")
}

function formatEventCode(date: Date): string {
	const day = String(date.getDate()).padStart(2, "0")
	const month = String(date.getMonth() + 1).padStart(2, "0")
	return `${day}-${month}-${date.getFullYear()}`
}

const themeWhite = readThemeColor("--color-white", "oklch(0.9672 0 0)")
const themeLime = readThemeColor("--color-lime", "oklch(0.928 0.2202 125)")

const myBadgeData: BadgeData = {
	name: "Rémy",
	roleType: t("about.hero.badge.role"),
	eventCode: formatEventCode(new Date()),
	barcodeCode: "REMY02062004",
	date: t("about.hero.badge.available"),
	location: "LYON, FRANCE",
	venue: t("about.hero.badge.venue"),
	address: t("about.hero.badge.skills"),
	website: "www.remycanal.me",
	email: CONTACT_EMAIL,
	linkedin: "https://www.linkedin.com/in/remy-canal",
	company: "Rémy Canal",
	tagline: t("about.hero.badge.tagline"),
	labels: {
		scan: t("about.hero.badge.scan"),
		email: t("about.hero.badge.email"),
		portfolio: t("about.hero.badge.portfolio"),
		details: t("about.hero.badge.details"),
		badge: t("about.hero.badge.badge"),
	},
	colors: {
		cardBg: "#000000",
		accentColor: themeLime,
		nameColor: themeWhite,
		roleColor: withAlpha(themeWhite, 0.78),
		metaColor: withAlpha(themeWhite, 0.55),
		footerText: withAlpha(themeWhite, 0.85),
	},
}
</script>

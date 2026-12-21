<script setup lang="ts">
import type { BadgeState } from "@/components/ui/Badge.vue"
import { CONTACT_EMAIL } from "@/constants/contact"

type FooterLink = {
	to: string
	key: string
}

type SocialLink = {
	href: string
	label: string
}

type FooterTheme = "lime" | "violet"

const { triggerEl = null, theme = "violet" } = defineProps<{
	triggerEl?: HTMLElement | null
	theme?: FooterTheme
}>()

const { t, locale } = useI18n()
const localePath = useLocalePath()

const isFrench = computed(() => locale.value.startsWith("fr"))

const BADGE_LABELS = {
	idle: t("contact.badge.copy"),
	press: t("contact.badge.copy"),
	drag: t("contact.badge.copy"),
	view: t("contact.badge.copied"),
}

const BADGE_OFFSET = { x: 84, y: 64 }

const themeClasses = computed(() =>
	theme === "lime"
		? {
				surface: "bg-lime",
				background: "bg-black text-white bg-grid-black",
				muted: "text-white/50",
				hover: "hover:text-lime",
				legalMuted: "text-white/60",
				tag: "bg-black-light text-white",
				badgeBg: "var(--color-violet)",
				badgeText: "var(--color-white)",
			}
		: {
				surface: "bg-violet",
				background: "bg-white text-black bg-grid-white",
				muted: "text-black/50",
				hover: "hover:text-violet",
				legalMuted: "text-black/60",
				tag: "bg-gray-light text-black",
				badgeBg: "var(--color-lime)",
				badgeText: "var(--color-black)",
			}
)

const links: FooterLink[] = [
	{ to: "/", key: "nav.home" },
	{ to: "/about", key: "nav.about" },
	{ to: "/work", key: "nav.work" },
	{ to: "/playground", key: "nav.playground" },
	{ to: "/resume", key: "nav.resume" },
	{ to: "/blog", key: "nav.blog" },
	{ to: "/contact", key: "nav.contact" },
]

const legalLinks: FooterLink[] = [
	{ to: "/credits", key: "footer.legal.credits" },
	{ to: "/legal-notice", key: "footer.legal.legalNotice" },
	{ to: "/privacy-policy", key: "footer.legal.privacy" },
	{ to: "/terms", key: "footer.legal.terms" },
]

const socialLinks: SocialLink[] = [
	{ href: "https://www.awwwards.com/remy.cnl", label: "Awwwards" },
	{ href: "https://dribbble.com/remycanal", label: "Dribbble" },
	// { href: "https://www.behance.net/remycanal", label: "Behance" },
	{ href: "https://www.instagram.com/madebyremycanal", label: "Instagram" },
	{ href: "https://github.com/remycnl", label: "GitHub" },
	{ href: "https://www.linkedin.com/in/remy-canal", label: "LinkedIn" },
]

const year = new Date().getFullYear()

const isDesktopPointer = useDesktopPointer()
const { copied, copy } = useCopyToClipboard()

const isHoveringEmail = shallowRef(false)
const badgeState = computed<BadgeState | undefined>(() =>
	copied.value ? "view" : undefined
)
const tagLabel = computed(() =>
	isDesktopPointer.value ? t("footer.copiedDesktop") : t("contact.copiedTag")
)
const badge = useBadgePresentation({
	active: isHoveringEmail,
	state: badgeState,
	labels: BADGE_LABELS,
	offset: BADGE_OFFSET,
	bgColor: computed(() => themeClasses.value.badgeBg),
	textColor: computed(() => themeClasses.value.badgeText),
})

function onEmailPointerEnter(event: PointerEvent) {
	if (event.pointerType === "mouse") isHoveringEmail.value = true
}

async function copyEmail() {
	const success = await copy(CONTACT_EMAIL)

	if (!success) {
		window.location.href = `mailto:${CONTACT_EMAIL}`
		return
	}

	if (!isDesktopPointer.value) navigator.vibrate?.(12)
}
</script>

<template>
	<footer class="h-full w-full p-2 lg:p-4" :class="themeClasses.surface">
		<div
			class="p-edge relative isolate flex h-full flex-col overflow-hidden rounded-lg"
			:class="themeClasses.background"
		>
			<UiGridBeams :theme="theme" />

			<div
				class="pointer-events-none absolute inset-0 z-0 mt-10 flex items-center justify-center overflow-hidden 2xl:mt-0"
			>
				<LazyAppLogoScene
					v-if="triggerEl"
					:key="theme"
					class="pointer-events-auto"
					skip-intro
					scroll-reveal
					:body-color="theme === 'lime' ? 'var(--color-lime)' : 'var(--color-violet)'"
					:face-color="theme === 'lime' ? 'var(--color-lime)' : 'var(--color-violet)'"
					:trigger-el="triggerEl"
					style="--logo-scene-width: min(80vw, 62svh, 40rem)"
				/>
			</div>

			<UiBadgeCursor :badge="badge" />

			<div
				class="pointer-events-none relative z-10 grid flex-1 grid-cols-2 grid-rows-[auto_auto_minmax(2.5rem,1fr)_auto] gap-(--footer-gap) [--footer-gap:1.25rem] [grid-template-areas:'intro_intro'_'nav_social'_'spacer_copy'_'legal_copy'] sm:grid-cols-[1fr_auto] sm:[--footer-gap:1.5rem] sm:[grid-template-areas:'intro_nav'_'social_nav'_'spacer_spacer'_'copy_legal'] lg:grid-cols-[1fr_auto_1fr] lg:grid-rows-[auto_minmax(var(--footer-gap),1fr)_auto] lg:[--footer-gap:clamp(0.75rem,2.4svh,1.75rem)] lg:[grid-template-areas:'intro_intro_nav'_'social_spacer_nav'_'social_copy_legal'] xl:[--footer-gap:clamp(0.875rem,2.8svh,2rem)] 2xl:[--footer-gap:clamp(1rem,3.2svh,2.5rem)]"
			>
				<div class="flex flex-col gap-(--footer-gap) [grid-area:intro]">
					<p
						class="font-vg5000 text-fit pointer-events-auto text-[0.65rem] tracking-[0.35em] uppercase sm:text-xs"
						:class="themeClasses.muted"
					>
						{{ t("footer.available") }}
					</p>

					<div
						class="relative z-20 w-fit max-w-full text-2xl sm:text-3xl xl:text-4xl 2xl:text-5xl"
					>
						<button
							type="button"
							:aria-label="t('contact.copyAria', { email: CONTACT_EMAIL })"
							class="pointer-events-auto relative mx-[-0.25em] my-[-0.5em] flex cursor-pointer touch-manipulation overflow-clip px-[0.25em] py-[0.5em] select-none [-webkit-tap-highlight-color:transparent]"
							:class="themeClasses.hover"
							@pointerenter="onEmailPointerEnter"
							@pointerleave="isHoveringEmail = false"
							@click="copyEmail"
						>
							<span
								v-roll-hover
								class="font-vg5000 text-fit-x tracking-tight break-all whitespace-nowrap transition-[translate] duration-500 ease-[cubic-bezier(.34,1.3,.64,1)] motion-reduce:transition-none"
								:class="copied ? '-translate-y-[calc(100%+1em)]' : 'translate-y-0'"
							>
								{{ CONTACT_EMAIL }}
							</span>

							<span
								aria-hidden="true"
								class="font-vg5000 pointer-events-none absolute inset-x-0 inset-y-[0.3em] flex items-center justify-center rounded-xs transition-[translate] duration-500 ease-[cubic-bezier(.34,1.3,.64,1)] motion-reduce:transition-none lg:rounded-md"
								:class="[
									themeClasses.tag,
									copied ? 'translate-y-0' : 'translate-y-[calc(100%+0.5em)]',
								]"
							>
								<span
									class="text-fit text-[0.65rem] tracking-[0.14em] whitespace-nowrap uppercase lg:text-xs 2xl:text-lg"
								>
									{{ tagLabel }}
								</span>
							</span>
						</button>

						<span class="sr-only" role="status" aria-live="polite">
							{{ copied ? t("contact.copiedStatus") : "" }}
						</span>
					</div>
				</div>

				<nav
					:aria-label="t('footer.navAria')"
					class="flex flex-col gap-(--footer-gap) self-start [grid-area:nav] sm:items-end sm:justify-self-end"
				>
					<NuxtLink
						v-for="link in links"
						:key="link.to"
						:to="localePath(link.to)"
						v-roll-hover
						class="font-lineal-bold text-fit pointer-events-auto w-fit text-[0.7rem] tracking-[0.15em] whitespace-nowrap uppercase transition-colors duration-200 sm:text-xs"
						:class="themeClasses.hover"
					>
						{{ t(link.key) }}
					</NuxtLink>
				</nav>

				<nav
					:aria-label="t('contact.socials')"
					class="pointer-events-auto flex flex-col items-end gap-(--footer-gap) self-start justify-self-end [grid-area:social] sm:flex-row sm:flex-wrap sm:items-start sm:justify-self-start lg:flex-col lg:flex-nowrap lg:self-end 2xl:flex-row 2xl:flex-wrap"
				>
					<a
						v-for="social in socialLinks"
						:key="social.href"
						:href="social.href"
						target="_blank"
						rel="noopener noreferrer"
						v-roll-hover
						class="font-lineal-bold text-fit pointer-events-auto w-fit shrink-0 text-[0.7rem] tracking-[0.15em] whitespace-nowrap uppercase transition-colors duration-200 sm:text-xs"
						:class="themeClasses.hover"
					>
						{{ social.label }}
					</a>
				</nav>

				<p
					class="font-vg5000 text-fit pointer-events-auto rotate-180 self-end justify-self-end text-[0.65rem] tracking-[0.15em] whitespace-nowrap [grid-area:copy] [writing-mode:vertical-lr] sm:rotate-0 sm:justify-self-start sm:text-left sm:[writing-mode:horizontal-tb] lg:justify-self-center lg:text-center"
					:class="themeClasses.legalMuted"
				>
					{{ t("footer.rights", { year }) }}
				</p>

				<ul
					v-if="legalLinks.length"
					class="font-vg5000 flex flex-col items-start gap-(--footer-gap) self-end justify-self-start text-left text-[10px] tracking-[0.08em] uppercase [grid-area:legal] sm:justify-self-end sm:text-right sm:text-[0.65rem] sm:tracking-[0.15em]"
					:class="
						isFrench
							? 'sm:items-end 2xl:flex-row 2xl:flex-wrap 2xl:items-center 2xl:justify-end'
							: 'sm:flex-row sm:flex-wrap sm:items-center sm:justify-end'
					"
				>
					<li v-for="legal in legalLinks" :key="legal.to" class="flex shrink-0">
						<NuxtLink
							:to="localePath(legal.to)"
							v-roll-hover
							class="text-fit pointer-events-auto whitespace-nowrap transition-colors duration-200"
							:class="themeClasses.hover"
						>
							{{ t(legal.key) }}
						</NuxtLink>
					</li>
				</ul>
			</div>
		</div>
	</footer>
</template>

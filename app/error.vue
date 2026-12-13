<script setup lang="ts">
import type { NuxtError } from "#app"
import { LEGAL } from "@/constants/legal"

const props = defineProps<{ error: NuxtError }>()

const { t } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const router = useRouter()
const requestUrl = useRequestURL()
const isDev = import.meta.dev
const heading = useTemplateRef<HTMLElement>("heading")
const canGoBack = ref(false)
const { copied, copy } = useCopyToClipboard()

const KNOWN_CODES = [400, 401, 403, 404, 405, 408, 410, 429, 500, 502, 503, 504]

const code = computed(() => props.error.status ?? 500)

const messageKey = computed(() => {
	if (KNOWN_CODES.includes(code.value)) return `e${code.value}`
	return code.value >= 500 ? "e500" : "default"
})

const info = computed(() => ({
	title: t(`error.${messageKey.value}.title`),
	text: t(`error.${messageKey.value}.text`),
}))

const canRetry = computed(
	() => code.value >= 500 || code.value === 408 || code.value === 429
)

const attemptedPath = computed(() => route.fullPath)
const pageUrl = computed(() => `${requestUrl.origin}${route.fullPath}`)

const reportHref = computed(() => {
	const siteName = new URL(LEGAL.url).hostname.replace(/^www\./, "")
	const subject = `[${siteName}] ${code.value} - ${info.value.title}`
	const body = [
		t("error.mail.hi"),
		"",
		t("error.mail.intro"),
		"",
		`${t("error.mail.error")}: ${code.value} - ${info.value.title}`,
		`${t("error.mail.page")}: ${pageUrl.value}`,
		"",
		t("error.mail.what"),
		"",
		"",
		t("error.mail.thanks"),
	].join("\r\n")
	return `mailto:${LEGAL.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
})

const devStack = computed(() =>
	props.error.stack ? String(props.error.stack).replace(/<[^>]+>/g, "") : ""
)

useSeoMeta({
	title: () => `${code.value} – ${info.value.title}`,
	description: () => info.value.text,
	robots: "noindex, nofollow",
})
useHead({ bodyAttrs: { class: "bg-black" } })

const goHome = () => clearError({ redirect: localePath("/") })
const retry = () => clearError()
const goBack = () => clearError().then(() => router.back())

const copyEmail = async () => {
	const success = await copy(LEGAL.email)

	if (!success) {
		window.location.href = `mailto:${LEGAL.email}`
	}
}

onMounted(() => {
	canGoBack.value = !!window.history.state?.back
	heading.value?.focus()
})
</script>

<template>
	<div
		class="relative isolate grid min-h-dvh grid-rows-[1fr_auto] overflow-hidden bg-black text-center text-white"
	>
		<div
			aria-hidden="true"
			class="logo-mark pointer-events-none absolute bottom-0 left-0 -z-10 aspect-square h-[clamp(28rem,105dvh,80rem)] translate-x-[-8%] translate-y-[12%]"
		/>

		<main
			class="px-edge py-section flex flex-col items-center justify-center gap-[clamp(1.5rem,4vw,3rem)]"
		>
			<p
				aria-hidden="true"
				class="font-lineal-heavy text-lime text-[clamp(7rem,30vw,24rem)] leading-[0.78] tracking-tighter"
			>
				{{ code }}
			</p>

			<div class="flex max-w-2xl flex-col items-center gap-4" role="alert">
				<h1
					ref="heading"
					tabindex="-1"
					class="font-lineal-bold leading-fit text-4xl outline-none sm:text-5xl"
				>
					{{ info.title }}
				</h1>
				<p class="text-gray-light/70 text-lg">{{ info.text }}</p>
				<p v-if="code === 404" class="font-vg5000 text-gray-light/70 text-sm break-all">
					{{ attemptedPath }}
				</p>
			</div>

			<nav
				:aria-label="t('error.recovery')"
				class="flex flex-wrap items-center justify-center gap-4"
			>
				<UiAnimatedButton
					:label="t('error.home')"
					size="medium"
					pill="white"
					bubble="lime"
					text="black"
					icon="black"
					:nuxtlink="false"
					@click="goHome"
				/>
				<UiAnimatedButton
					v-if="canRetry"
					:label="t('error.retry')"
					size="medium"
					pill="lime"
					bubble="white"
					text="black"
					icon="black"
					:nuxtlink="false"
					@click="retry"
				/>
				<UiAnimatedButton
					v-if="canGoBack && !canRetry"
					:label="t('error.back')"
					size="medium"
					pill="white"
					bubble="lime"
					text="black"
					icon="black"
					:nuxtlink="false"
					@click="goBack"
				/>
			</nav>

			<details
				v-if="isDev"
				class="font-vg5000 mx-auto h-fit w-fit max-w-full rounded-2xl border border-white/15 bg-black p-4 text-left text-sm"
				open
			>
				<summary class="cursor-pointer">Developer details</summary>
				<dl class="mt-3 grid gap-1">
					<div>
						<dt class="inline">Status:</dt>
						{{ error.status }} {{ error.statusText }}
					</div>
					<div>
						<dt class="inline">Message:</dt>
						{{ error.message }}
					</div>
					<div>
						<dt class="inline">Path:</dt>
						{{ route.fullPath }}
					</div>
				</dl>
				<pre
					v-if="devStack"
					class="mt-3 max-h-full max-w-full overflow-auto text-xs whitespace-pre-wrap"
					>{{ devStack }}</pre>
			</details>
		</main>

		<footer
			class="px-edge py-edge font-vg5000 text-gray-light/70 flex flex-col items-center gap-3 text-sm"
		>
			<p>{{ t("error.problem") }}</p>
			<p class="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
				<a
					:href="reportHref"
					class="decoration-lime hover:text-lime focus-visible:outline-lime text-white underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4"
				>
					{{ t("error.report") }}
				</a>
				<button
					type="button"
					class="focus-visible:outline-lime underline underline-offset-4 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4"
					@click="copyEmail"
				>
					{{ copied ? t("error.emailCopied") : t("error.copyEmail") }}
				</button>
			</p>
			<span class="sr-only" role="status">{{
				copied ? t("error.emailCopiedStatus") : ""
			}}</span>
		</footer>
	</div>
</template>

<style scoped>
.logo-mark {
	background-color: var(--color-black-light);
	-webkit-mask: url("/logos/R-white.svg") no-repeat left bottom / contain;
	mask: url("/logos/R-white.svg") no-repeat left bottom / contain;
}
</style>

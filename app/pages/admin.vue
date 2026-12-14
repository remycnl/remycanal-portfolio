<script setup lang="ts">
import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import type { Drawing } from "@/utils/drawing"
import TestimonialScroll from "~/components/about/testimonials/Scroll.vue"

interface Testimonial {
	id: string
	name: string
	role: string | null
	message: string | null
	drawing: Drawing | null
	avatar_url: string | null
	approved: boolean
	created_at: string
	source_locale: "fr" | "en" | null
	translations: Partial<Record<"fr" | "en", { message: string; role: string }>>
}

interface CredentialField {
	name: "email" | "password"
	label: string
	type: "email" | "password"
	placeholder: string
	autocomplete: string
}

type AdminView = "checking" | "signed-out" | "loading" | "dashboard"
type TestimonialFilter = "pending" | "published" | "all"
type AdminRequestOptions = {
	method?: "POST" | "PATCH" | "DELETE"
	body?: object
}

definePageMeta({
	layout: false,
	footerTheme: "lime",
	clickEffectTheme: "lime",
	loaderTheme: "light",
})
const { t, locale, setLocale } = useI18n()
useSeoMeta({ title: () => t("admin.title"), robots: "noindex, nofollow" })

const localePath = useLocalePath()

const FILTERS: readonly { value: TestimonialFilter; label: string }[] = [
	{ value: "pending", label: "To review" },
	{ value: "published", label: "Published" },
	{ value: "all", label: "All" },
]

const FIELDS: readonly CredentialField[] = [
	{
		name: "email",
		label: "Email",
		type: "email",
		placeholder: "you@example.com",
		autocomplete: "username",
	},
	{
		name: "password",
		label: "Password",
		type: "password",
		placeholder: "Your password",
		autocomplete: "current-password",
	},
]

const INTERACTIVE_CLASS = [
	"touch-manipulation select-none [-webkit-tap-highlight-color:transparent]",
	"transition duration-150 ease-out motion-reduce:transition-none",
	"active:scale-[0.97] motion-reduce:active:scale-100",
	"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime",
].join(" ")

const BUTTON_BASE = [
	INTERACTIVE_CLASS,
	"font-vg5000 box-fit text-center whitespace-nowrap",
	"disabled:cursor-wait disabled:opacity-50",
].join(" ")
const BUTTON_COMPACT = `${BUTTON_BASE} inline-block rounded-lg text-xs [--fit-y:1.1em] [--fit-x:1.5em]`
const BUTTON_WIDE = `${BUTTON_BASE} block w-full rounded-xl text-sm [--fit-y:1.6em]`

const BUTTON_TOOLBAR = "bg-black-light text-white/80 hover:bg-white/10 hover:text-white"
const BUTTON_PRIMARY = "bg-lime text-black hover:bg-white"
const BUTTON_GHOST =
	"text-white/80 inset-ring inset-ring-white/15 hover:text-white hover:inset-ring-white/40"
const BUTTON_DANGER = "text-red-300 inset-ring inset-ring-red-300/25 hover:bg-red-300/10"
const BUTTON_DANGER_SOLID = "bg-red-300 text-black hover:bg-red-200"

const TAB_CLASS = [
	INTERACTIVE_CLASS,
	"font-vg5000 box-fit relative rounded-lg text-center text-xs whitespace-nowrap",
	"[--fit-y:0.8em] [--fit-x:0.8em]",
].join(" ")

const LINK_CLASS = [
	INTERACTIVE_CLASS,
	"font-vg5000 inline-block text-xs text-white/50 hover:text-white",
].join(" ")

const LABEL_CLASS = [
	"font-vg5000 text-sm text-white/50",
	"transition-colors duration-200 group-focus-within:text-white motion-reduce:transition-none",
].join(" ")

const FIELD_CLASS = [
	"font-lineal-regular block h-14 w-full rounded-xl bg-black px-5 text-lg text-white caret-lime",
	"selection:bg-lime selection:text-black",
	"placeholder:font-lineal-light placeholder:text-white/30",
	"outline-[3px] outline-offset-0 outline-transparent",
	"transition-[outline-color] duration-200",
	"focus-visible:outline-lime",
	"disabled:opacity-50",
	"[&:-webkit-autofill]:[transition:background-color_9999s_ease-out_0s]",
	"[&:-webkit-autofill]:[-webkit-text-fill-color:var(--color-white)]",
	"motion-reduce:transition-none",
].join(" ")

const ERROR_SLOT_CLASS = [
	"grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
	"motion-reduce:transition-none",
].join(" ")
const ERROR_BASE_CLASS =
	"font-vg5000 box-fit w-fit rounded-sm bg-red-300/10 text-xs text-red-300"
const ERROR_TEXT_CLASS = `${ERROR_BASE_CLASS} mt-3`

const inputId = (name: CredentialField["name"]) => `admin-${name}`

const config = useRuntimeConfig()
const supabase = shallowRef<SupabaseClient | null>(null)
const view = ref<AdminView>("checking")
const filter = ref<TestimonialFilter>("pending")
const credentials = reactive({ email: "", password: "" })
const signingIn = ref(false)
const adminEmail = ref("")
const testimonials = ref<Testimonial[]>([])
const errorMessage = ref("")
const shownError = ref("")
const actionId = ref<string | null>(null)
const refreshing = ref(false)
const editing = ref<Testimonial | null>(null)
const pendingDelete = ref<Testimonial | null>(null)
const deleteDialog = ref<HTMLDialogElement | null>(null)

const pendingCount = computed(
	() => testimonials.value.filter((item) => !item.approved).length
)
const publishedCount = computed(
	() => testimonials.value.filter((item) => item.approved).length
)
const visibleTestimonials = computed(() => {
	if (filter.value === "pending")
		return testimonials.value.filter((item) => !item.approved)
	if (filter.value === "published")
		return testimonials.value.filter((item) => item.approved)
	return testimonials.value
})

const activeIndex = computed(() => FILTERS.findIndex((tab) => tab.value === filter.value))
const indicatorStyle = computed(() => ({
	transform: `translateX(${activeIndex.value * 100}%)`,
}))

watch(errorMessage, (message) => {
	if (message) shownError.value = message
})

function filterCount(value: TestimonialFilter) {
	if (value === "pending") return pendingCount.value
	if (value === "published") return publishedCount.value
	return testimonials.value.length
}

function getStatusCode(error: unknown) {
	if (typeof error !== "object" || error === null) return undefined
	if ("statusCode" in error && typeof error.statusCode === "number")
		return error.statusCode
	if ("status" in error && typeof error.status === "number") return error.status
	return undefined
}

async function requestAdmin<T>(url: string, options: AdminRequestOptions = {}) {
	const client = supabase.value
	if (!client) throw new Error("Supabase client is unavailable")

	const { data, error } = await client.auth.getSession()
	if (error) throw error
	const accessToken = data.session?.access_token
	if (!accessToken) throw new Error("Your session has expired. Sign in again.")

	return await $fetch<T>(url, {
		method: options.method,
		body: options.body,
		headers: { Authorization: `Bearer ${accessToken}` },
	})
}

async function loadTestimonials() {
	testimonials.value = await requestAdmin<Testimonial[]>("/api/admin/testimonials")
}

async function handleRequestError(error: unknown, fallback: string) {
	const statusCode = getStatusCode(error)
	if (statusCode === 401 || statusCode === 403) {
		await supabase.value?.auth.signOut()
		adminEmail.value = ""
		testimonials.value = []
		pendingDelete.value = null
		view.value = "signed-out"
		errorMessage.value =
			statusCode === 403 ? "admin.errors.access" : "admin.errors.expired"
		return
	}
	errorMessage.value = fallback
}

async function restoreSession() {
	const client = supabase.value
	if (!client) return

	const { data, error } = await client.auth.getSession()
	if (error) {
		view.value = "signed-out"
		errorMessage.value = "admin.errors.restore"
		return
	}
	if (!data.session) {
		view.value = "signed-out"
		return
	}

	view.value = "loading"
	try {
		await loadTestimonials()
		adminEmail.value = data.session.user.email ?? ""
		view.value = "dashboard"
	} catch (requestError) {
		const statusCode = getStatusCode(requestError)
		if (statusCode === 401 || statusCode === 403) await client.auth.signOut()
		adminEmail.value = ""
		view.value = "signed-out"
		errorMessage.value =
			statusCode === 403 ? "admin.errors.forbidden" : "admin.errors.load"
	}
}

onMounted(async () => {
	const url = config.public.supabaseUrl
	const key = config.public.supabasePublishableKey
	if (!url || !key) {
		view.value = "signed-out"
		errorMessage.value = "admin.errors.config"
		return
	}

	supabase.value = createClient(url, key, {
		auth: {
			autoRefreshToken: true,
			detectSessionInUrl: true,
			persistSession: true,
		},
	})
	await restoreSession()
})

async function signIn() {
	const client = supabase.value
	const emailValue = credentials.email.trim()
	if (!client || signingIn.value || !emailValue || !credentials.password) return

	signingIn.value = true
	errorMessage.value = ""
	try {
		const { data, error } = await client.auth.signInWithPassword({
			email: emailValue,
			password: credentials.password,
		})
		if (error) throw error

		await loadTestimonials()
		adminEmail.value = data.user.email ?? emailValue
		credentials.password = ""
		view.value = "dashboard"
	} catch (error) {
		await client.auth.signOut()
		adminEmail.value = ""
		errorMessage.value =
			getStatusCode(error) === 403 ? "admin.errors.forbidden" : "admin.errors.signIn"
	} finally {
		signingIn.value = false
	}
}

async function signOut() {
	const { error } = (await supabase.value?.auth.signOut()) ?? {}
	if (error) {
		errorMessage.value = "admin.errors.signOut"
		return
	}
	adminEmail.value = ""
	testimonials.value = []
	errorMessage.value = ""
	view.value = "signed-out"
}

async function refreshTestimonials() {
	refreshing.value = true
	errorMessage.value = ""
	try {
		await loadTestimonials()
	} catch (error) {
		await handleRequestError(error, "admin.errors.refresh")
	} finally {
		refreshing.value = false
	}
}

async function setApproved(item: Testimonial, approved: boolean) {
	actionId.value = item.id
	errorMessage.value = ""
	try {
		const updated = await requestAdmin<Pick<Testimonial, "approved" | "avatar_url">>(
			`/api/admin/testimonials/${item.id}`,
			{ method: "PATCH", body: { approved } }
		)
		item.approved = updated.approved
		item.avatar_url = updated.avatar_url
	} catch (error) {
		await handleRequestError(error, "admin.errors.update")
	} finally {
		actionId.value = null
	}
}

const savingSourceId = ref<string | null>(null)

async function setSourceLocale(item: Testimonial, value: Testimonial["source_locale"]) {
	const previous = item.source_locale
	item.source_locale = value
	savingSourceId.value = item.id
	errorMessage.value = ""
	try {
		await requestAdmin(`/api/admin/testimonials/${item.id}`, {
			method: "PATCH",
			body: { source_locale: value },
		})
	} catch (error) {
		item.source_locale = previous
		await handleRequestError(error, "admin.errors.update")
	} finally {
		savingSourceId.value = null
	}
}

function askToDelete(item: Testimonial) {
	pendingDelete.value = item
	nextTick(() => deleteDialog.value?.showModal())
}

function closeDeleteDialog() {
	deleteDialog.value?.close()
}

async function deleteTestimonial() {
	const item = pendingDelete.value
	if (!item) return

	actionId.value = item.id
	errorMessage.value = ""
	try {
		await requestAdmin(`/api/admin/testimonials/${item.id}`, { method: "DELETE" })
		testimonials.value = testimonials.value.filter(
			(testimonial) => testimonial.id !== item.id
		)
		closeDeleteDialog()
	} catch (error) {
		await handleRequestError(error, "admin.errors.remove")
	} finally {
		actionId.value = null
	}
}

function initials(name: string) {
	return (
		name
			.trim()
			.split(/\s+/)
			.slice(0, 2)
			.map((part) => part[0])
			.join("")
			.toUpperCase() || "?"
	)
}

function formatDate(value: string) {
	return new Intl.DateTimeFormat(locale.value, { dateStyle: "medium" }).format(
		new Date(value)
	)
}
</script>

<template>
	<main
		class="p-edge bg-grid-black relative isolate flex min-h-svh flex-col bg-black text-white"
	>
		<UiGridBeams theme="black" />
		<!-- Checking / loading -->
		<section
			v-if="view === 'checking' || view === 'loading'"
			class="font-vg5000 relative z-10 grid flex-1 place-content-center text-sm text-white/50"
			aria-live="polite"
		>
			{{ t(view === "checking" ? "admin.checking" : "admin.loading") }}
		</section>

		<!-- Sign in -->
		<section
			v-else-if="view === 'signed-out'"
			class="relative z-10 flex flex-1 flex-col items-center justify-center gap-6"
		>
			<form
				class="bg-black-light flex w-full max-w-sm flex-col gap-6 rounded-xl p-6 sm:p-8"
				:aria-busy="signingIn"
				@submit.prevent="signIn"
			>
				<div class="flex flex-col gap-2">
					<h1 class="font-lineal text-3xl leading-none">{{ t("admin.signIn") }}</h1>
					<p class="text-sm text-white/50">{{ t("admin.hint") }}</p>
				</div>

				<div v-for="field in FIELDS" :key="field.name" class="group flex flex-col">
					<label :for="inputId(field.name)" :class="LABEL_CLASS" class="mb-2.5 pl-5">
						{{ t(`admin.${field.name}`) }}
					</label>
					<input
						:id="inputId(field.name)"
						v-model="credentials[field.name]"
						:type="field.type"
						:name="field.name"
						:autocomplete="field.autocomplete"
						:placeholder="
							field.name === 'password' ? t('admin.password') : field.placeholder
						"
						:disabled="signingIn"
						:class="FIELD_CLASS"
						required
					/>

					<div
						v-if="field.name === 'password'"
						:class="[
							ERROR_SLOT_CLASS,
							errorMessage ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
						]"
					>
						<div class="min-h-0 overflow-hidden">
							<p role="alert" :aria-hidden="!errorMessage" :class="ERROR_TEXT_CLASS">
								{{ shownError && t(shownError) }}
							</p>
						</div>
					</div>
				</div>

				<button
					type="submit"
					:class="[BUTTON_WIDE, BUTTON_PRIMARY]"
					:disabled="signingIn"
				>
					{{ t(signingIn ? "admin.loading" : "admin.signIn") }}
				</button>
			</form>

			<NuxtLink :to="localePath('/')" :class="LINK_CLASS">{{ t("admin.back") }}</NuxtLink>
		</section>

		<!-- Dashboard -->
		<section
			v-else
			class="relative z-10 mx-auto flex w-full max-w-360 flex-1 flex-col gap-8"
		>
			<div class="flex flex-col">
				<div class="flex flex-wrap items-center justify-between gap-4">
					<div class="min-w-0">
						<h1 class="font-lineal text-3xl leading-none sm:text-4xl">
							{{ t("admin.heading") }}
						</h1>
						<p class="font-vg5000 mt-2 truncate text-xs text-white/50">
							{{ adminEmail }}
						</p>
					</div>

					<div class="flex flex-wrap items-center gap-2">
						<NuxtLink :to="localePath('/')" :class="[BUTTON_COMPACT, BUTTON_TOOLBAR]"
							>Portfolio</NuxtLink
						>
						<button
							type="button"
							:class="[BUTTON_COMPACT, BUTTON_TOOLBAR]"
							:disabled="refreshing"
							@click="refreshTestimonials"
						>
							{{ t(refreshing ? "admin.loading" : "admin.refresh") }}
						</button>
						<button
							type="button"
							:class="[BUTTON_COMPACT, BUTTON_TOOLBAR]"
							@click="signOut"
						>
							{{ t("admin.signOut") }}
						</button>
						<button
							type="button"
							:class="[BUTTON_COMPACT, BUTTON_TOOLBAR]"
							@click="setLocale(locale === 'fr' ? 'en' : 'fr')"
						>
							{{ locale === "fr" ? "EN" : "FR" }}
						</button>
					</div>
				</div>

				<div
					:class="[
						ERROR_SLOT_CLASS,
						errorMessage ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
					]"
				>
					<div class="min-h-0 overflow-hidden">
						<p role="alert" :aria-hidden="!errorMessage" :class="ERROR_TEXT_CLASS">
							{{ shownError && t(shownError) }}
						</p>
					</div>
				</div>
			</div>

			<!-- Filtres -->
			<nav
				class="bg-black-light relative grid w-full grid-cols-3 rounded-xl p-1 sm:inline-grid sm:w-fit"
				:aria-label="t('admin.filter')"
			>
				<span
					class="pointer-events-none absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-lg bg-white/10 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
					:style="indicatorStyle"
					aria-hidden="true"
				/>
				<button
					v-for="tab in FILTERS"
					:key="tab.value"
					type="button"
					:class="[
						TAB_CLASS,
						filter === tab.value ? 'text-white' : 'text-white/50 hover:text-white',
					]"
					:aria-pressed="filter === tab.value"
					@click="filter = tab.value"
				>
					{{ t(`admin.${tab.value}`) }}
					<span class="ml-1 tabular-nums opacity-50">{{ filterCount(tab.value) }}</span>
				</button>
			</nav>

			<div
				v-if="visibleTestimonials.length"
				class="grid grid-cols-[repeat(auto-fill,minmax(20rem,1fr))] gap-4"
			>
				<article
					v-for="item in visibleTestimonials"
					:key="item.id"
					class="bg-black-light flex h-full max-h-[min(36rem,80svh)] min-h-[min(28rem,75svh)] flex-col gap-5 rounded-xl p-5"
				>
					<header class="flex items-start justify-between gap-3">
						<div class="flex min-w-0 items-center gap-3">
							<img
								v-if="item.avatar_url"
								class="size-10 shrink-0 rounded-full object-cover"
								:src="item.avatar_url"
								alt=""
								width="40"
								height="40"
							/>
							<span
								v-else
								class="font-vg5000 grid size-10 shrink-0 place-items-center rounded-full bg-black text-xs text-white/70"
								aria-hidden="true"
							>
								<span class="text-fit">{{ initials(item.name) }}</span>
							</span>
							<div class="min-w-0">
								<h2 class="font-lineal truncate text-base leading-none">
									{{ item.name }}
								</h2>
								<p
									v-if="item.role"
									class="mt-1 truncate text-xs leading-tight text-white/55"
								>
									{{ item.role }}
								</p>
								<time
									class="font-vg5000 mt-1 block text-xs leading-none text-white/40"
									:datetime="item.created_at"
								>
									{{ formatDate(item.created_at) }}
								</time>
							</div>
						</div>

						<span
							class="font-vg5000 flex shrink-0 items-center gap-2 text-xs text-white/60"
						>
							<span
								class="size-cap rounded-full"
								:class="item.approved ? 'bg-lime-dark' : 'bg-lime'"
								aria-hidden="true"
							/>
							<span class="text-fit">{{
								t(item.approved ? "admin.published" : "admin.pending")
							}}</span>
						</span>
					</header>

					<TestimonialScroll
						:label="t('testimonials.card.noteFrom', { name: item.name })"
					>
						<div class="flex shrink-0 flex-col gap-4">
							<p
								v-if="item.message"
								class="text-sm leading-relaxed wrap-break-word whitespace-pre-line text-white/80"
							>
								{{ item.message }}
							</p>
							<AboutTestimonialsDrawingView
								v-if="item.drawing?.length"
								:strokes="item.drawing"
								:label="t('testimonials.card.drawingFrom', { name: item.name })"
								class="text-lime w-full rounded-lg bg-black p-3"
							/>
						</div>
					</TestimonialScroll>

					<AdminTestimonialsLocale
						v-if="item.message"
						:model-value="item.source_locale"
						:message="item.message"
						:translations="item.translations"
						:disabled="savingSourceId === item.id || !!actionId"
						@update:model-value="setSourceLocale(item, $event)"
					/>

					<footer class="flex flex-wrap gap-2">
						<button
							type="button"
							:class="[BUTTON_COMPACT, BUTTON_GHOST]"
							:disabled="!!actionId"
							@click="editing = item"
						>
							{{ t("admin.edit") }}
						</button>
						<button
							v-if="!item.approved"
							type="button"
							:class="[BUTTON_COMPACT, BUTTON_PRIMARY]"
							:disabled="!!actionId"
							@click="setApproved(item, true)"
						>
							{{ t(actionId === item.id ? "admin.loading" : "admin.approve") }}
						</button>
						<button
							v-else
							type="button"
							:class="[BUTTON_COMPACT, BUTTON_GHOST]"
							:disabled="!!actionId"
							@click="setApproved(item, false)"
						>
							{{ t(actionId === item.id ? "admin.loading" : "admin.unpublish") }}
						</button>
						<button
							type="button"
							:class="[BUTTON_COMPACT, BUTTON_DANGER]"
							:disabled="!!actionId"
							@click="askToDelete(item)"
						>
							{{ t(item.approved ? "admin.delete" : "admin.reject") }}
						</button>
					</footer>
				</article>
			</div>
			<p
				v-else
				class="bg-black-light font-vg5000 rounded-xl py-16 text-center text-sm text-white/50"
				aria-live="polite"
			>
				{{ t(filter === "pending" ? "admin.nothing" : "admin.empty") }}
			</p>

			<dialog
				ref="deleteDialog"
				class="bg-black-light m-auto w-[min(94vw,26rem)] rounded-xl p-6 text-white backdrop:bg-black/80 backdrop:backdrop-blur-sm"
				aria-labelledby="delete-title"
				@close="pendingDelete = null"
				@click.self="closeDeleteDialog"
			>
				<h2 id="delete-title" class="font-lineal text-2xl">
					{{ t(pendingDelete?.approved ? "admin.delete" : "admin.reject") + " ?" }}
				</h2>
				<p class="mt-3 text-sm leading-relaxed text-white/60">
					{{ t("admin.confirm", { name: pendingDelete?.name }) }}
				</p>
				<div class="mt-6 flex justify-end gap-2">
					<button
						type="button"
						:class="[BUTTON_COMPACT, BUTTON_GHOST]"
						@click="closeDeleteDialog"
					>
						{{ t("admin.cancel") }}
					</button>
					<button
						type="button"
						:class="[BUTTON_COMPACT, BUTTON_DANGER_SOLID]"
						:disabled="!!actionId"
						@click="deleteTestimonial"
					>
						{{
							t(
								actionId === pendingDelete?.id
									? "admin.loading"
									: pendingDelete?.approved
										? "admin.delete"
										: "admin.reject"
							)
						}}
					</button>
				</div>
			</dialog>
			<AdminTestimonialsEditor
				v-if="editing"
				:key="editing.id"
				:item="editing"
				:request="requestAdmin"
				@close="editing = null"
			/>
		</section>
	</main>
</template>

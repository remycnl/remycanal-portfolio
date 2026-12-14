<script setup lang="ts">
type Locale = "fr" | "en"
interface Translation {
	role: string
	message: string
}
interface EditableTestimonial {
	id: string
	name: string
	role: string | null
	message: string | null
	source_locale: Locale | null
	translations: Partial<Record<Locale, Translation>>
}

const props = defineProps<{
	item: EditableTestimonial
	request: <T>(
		url: string,
		options?: { method?: "POST" | "PATCH"; body?: object }
	) => Promise<T>
}>()
const emit = defineEmits<{ close: [] }>()
const { t } = useI18n()

const SOURCES = [
	{ value: null, label: "Auto" },
	{ value: "fr", label: "Français" },
	{ value: "en", label: "English" },
] as const

const dialog = useTemplateRef<HTMLDialogElement>("dialog")
const source = ref<Locale | null>(props.item.source_locale)
const target = computed<Locale>(() => (source.value === "fr" ? "en" : "fr"))
const sourceIndex = computed(() => SOURCES.findIndex((s) => s.value === source.value))

const original = reactive({
	name: props.item.name,
	role: props.item.role ?? "",
	message: props.item.message ?? "",
})
const storedTranslation = (): Translation => ({
	role: "",
	message: "",
	...(source.value && props.item.translations?.[target.value]),
})
const translated = reactive(storedTranslation())

const pending = ref<"translate" | "save" | null>(null)
const error = ref("")

function selectSource(value: Locale | null) {
	if (value === source.value) return
	source.value = value
	Object.assign(translated, storedTranslation())
}

async function run(kind: "translate" | "save", task: () => Promise<void>) {
	pending.value = kind
	error.value = ""
	try {
		await task()
	} catch {
		error.value = kind === "translate" ? "admin.errors.translate" : "admin.errors.update"
	} finally {
		pending.value = null
	}
}

const translate = () =>
	run("translate", async () => {
		const res = await props.request<Translation & { sourceLocale: Locale }>(
			"/api/admin/testimonials/translate",
			{
				method: "POST",
				body: { message: original.message, role: original.role, source: source.value },
			}
		)
		source.value = res.sourceLocale
		Object.assign(translated, { role: res.role, message: res.message })
	})

const save = () =>
	run("save", async () => {
		const updated = await props.request<Partial<EditableTestimonial>>(
			`/api/admin/testimonials/${props.item.id}`,
			{
				method: "PATCH",
				body: {
					name: original.name,
					role: original.role || null,
					message: original.message || null,
					source_locale: source.value,
					translations: source.value ? { [target.value]: { ...translated } } : {},
				},
			}
		)
		Object.assign(props.item, updated)
		dialog.value?.close()
	})

onMounted(() => dialog.value?.showModal())

const FOCUS =
	"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
const PRESS = `${FOCUS} transition duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none`
const BUTTON = `${PRESS} font-vg5000 box-fit rounded-lg text-xs whitespace-nowrap [--fit-y:1.1em] [--fit-x:1.5em]`
const BADGE =
	"font-vg5000 box-fit block rounded-sm text-xs [--fit-x:0.66em] [--fit-y:0.66em]"
const LABEL =
	"font-vg5000 flex justify-between gap-3 px-1 text-xs text-white/50 *:text-fit group-focus-within:text-white"
const FIELD =
	"font-lineal-regular block w-full rounded-xl bg-black px-4 text-base text-white caret-lime selection:bg-lime selection:text-black placeholder:text-white/30 outline-[3px] outline-offset-0 outline-transparent transition-[outline-color] duration-200 focus-visible:outline-lime disabled:opacity-40"
const PANEL = "bg-black-light flex min-w-0 flex-col gap-4 rounded-2xl p-4 sm:p-5"
</script>

<template>
	<dialog
		ref="dialog"
		class="m-auto max-h-[92dvh] w-[min(96vw,62rem)] overflow-hidden rounded-3xl bg-black p-0 text-white inset-ring inset-ring-white/10 transition duration-300 ease-out backdrop:bg-black/75 backdrop:backdrop-blur-md open:flex open:flex-col motion-reduce:transition-none starting:open:translate-y-4 starting:open:opacity-0"
		aria-labelledby="editor-title"
		data-lenis-prevent
		@close="emit('close')"
	>
		<form class="flex min-h-0 flex-col" @submit.prevent="save">
			<header class="flex items-center justify-between gap-4 px-5 pt-5 sm:px-7 sm:pt-7">
				<h2 id="editor-title" class="font-lineal text-fit text-3xl sm:text-4xl">
					{{ t("admin.edit") }}
				</h2>
				<button
					type="button"
					:class="PRESS"
					class="bg-black-light grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/10"
					:aria-label="t('overlay.close')"
					@click="dialog?.close()"
				>
					<svg
						class="size-4"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						aria-hidden="true"
					>
						<path d="m6 6 12 12M18 6 6 18" />
					</svg>
				</button>
			</header>

			<div
				class="flex min-h-0 flex-col gap-5 overflow-y-auto overscroll-contain p-5 sm:p-7"
			>
				<div class="grid items-end gap-4 md:grid-cols-2">
					<label class="group flex flex-col gap-2">
						<span :class="LABEL">
							<span>{{ t("admin.name") }}</span>
						</span>
						<input
							v-model="original.name"
							:class="FIELD"
							class="h-12"
							maxlength="50"
							required
						/>
					</label>

					<fieldset class="flex min-w-0 flex-col gap-2">
						<legend :class="LABEL" class="mb-2">
							<span>{{ t("admin.source.label") }}</span>
						</legend>
						<div class="bg-black-light relative grid h-12 grid-cols-3 rounded-xl p-1">
							<span
								class="pointer-events-none absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-lg bg-white/10 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
								:style="{ transform: `translateX(${sourceIndex * 100}%)` }"
								aria-hidden="true"
							/>
							<button
								v-for="option in SOURCES"
								:key="option.label"
								type="button"
								:class="[
									FOCUS,
									source === option.value
										? 'text-white'
										: 'text-white/50 hover:text-white',
								]"
								class="font-vg5000 relative grid place-items-center rounded-lg text-xs transition-colors"
								:aria-pressed="source === option.value"
								:disabled="!!pending"
								@click="selectSource(option.value)"
							>
								<span class="text-fit">{{ option.label }}</span>
							</button>
						</div>
					</fieldset>
				</div>

				<div class="grid gap-4 md:grid-cols-2">
					<section :class="PANEL" aria-labelledby="original-title">
						<div class="flex h-9 items-center gap-3">
							<span :class="BADGE" class="bg-white/10">
								{{ source?.toUpperCase() ?? "?" }}
							</span>
							<h3 id="original-title" class="font-lineal text-fit text-lg">
								{{ t("admin.original") }}
							</h3>
						</div>
						<label class="group flex flex-col gap-2">
							<span :class="LABEL">
								<span>{{ t("admin.role") }}</span>
							</span>
							<input v-model="original.role" :class="FIELD" class="h-12" maxlength="80" />
						</label>
						<label class="group flex flex-col gap-2">
							<span :class="LABEL">
								<span>{{ t("admin.message") }}</span>
								<span class="tabular-nums">{{ original.message.length }}/500</span>
							</span>
							<textarea
								v-model="original.message"
								:class="FIELD"
								class="field-sizing-content max-h-80 min-h-40 resize-none py-3 leading-relaxed"
								maxlength="500"
							/>
						</label>
					</section>

					<section
						:class="PANEL"
						aria-labelledby="translation-title"
						:aria-busy="pending === 'translate'"
					>
						<div class="flex h-9 items-center justify-between gap-3">
							<div class="flex min-w-0 items-center gap-3">
								<span :class="BADGE" class="bg-lime text-black">
									{{ source ? target.toUpperCase() : "?" }}
								</span>
								<h3
									id="translation-title"
									class="font-lineal text-fit my-[-0.3em] truncate py-[0.3em] text-lg"
								>
									{{ t("admin.translation") }}
								</h3>
							</div>
							<button
								type="button"
								:class="BUTTON"
								class="bg-violet shrink-0 text-white hover:brightness-115"
								:disabled="!!pending || !(original.message || original.role)"
								@click="translate"
							>
								{{ t(pending === "translate" ? "admin.loading" : "admin.translate") }}
							</button>
						</div>
						<div
							class="flex flex-col gap-4"
							:class="pending === 'translate' && 'motion-safe:animate-pulse'"
						>
							<label class="group flex flex-col gap-2">
								<span :class="LABEL">
									<span>{{ t("admin.role") }}</span>
								</span>
								<input
									v-model="translated.role"
									:class="FIELD"
									class="h-12"
									maxlength="160"
									:disabled="!source || !!pending"
								/>
							</label>
							<label class="group flex flex-col gap-2">
								<span :class="LABEL">
									<span>{{ t("admin.message") }}</span>
									<span class="tabular-nums">{{ translated.message.length }}/1000</span>
								</span>
								<textarea
									v-model="translated.message"
									:class="FIELD"
									class="field-sizing-content max-h-80 min-h-40 resize-none py-3 leading-relaxed"
									maxlength="1000"
									:disabled="!source || !!pending"
								/>
							</label>
						</div>
					</section>
				</div>
			</div>

			<footer
				class="flex flex-wrap items-center justify-end gap-2 border-t border-white/10 px-5 py-4 sm:px-7"
			>
				<p
					v-if="error"
					role="alert"
					class="font-vg5000 box-fit mr-auto rounded-sm bg-red-300/10 text-xs text-red-300 [--fit-x:1em] [--fit-y:1em]"
				>
					{{ t(error) }}
				</p>
				<button
					type="button"
					:class="BUTTON"
					class="text-white/80 inset-ring inset-ring-white/15 hover:inset-ring-white/40"
					@click="dialog?.close()"
				>
					{{ t("admin.cancel") }}
				</button>
				<button
					type="submit"
					:class="BUTTON"
					class="bg-lime text-black hover:bg-white"
					:disabled="!!pending"
				>
					{{ t(pending === "save" ? "admin.loading" : "admin.save") }}
				</button>
			</footer>
		</form>
	</dialog>
</template>

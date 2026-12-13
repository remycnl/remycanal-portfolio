<script setup lang="ts">
import type { Drawing } from "~/utils/drawing"

const emit = defineEmits<{ close: []; done: [] }>()

const { t } = useI18n()

const MAX_AVATAR_SIZE = 15 * 1024 * 1024
const MESSAGE_MAX = 500
const COUNTER_THRESHOLD = MESSAGE_MAX * 0.8

const LABEL_TEXT_CLASS = [
	"font-vg5000 pl-5 text-sm text-black/70",
	"transition-colors duration-200 group-focus-within:text-black motion-reduce:transition-none",
].join(" ")
const LABEL_CLASS = `${LABEL_TEXT_CLASS} mb-2.5`

const FIELD_CLASS = [
	"font-lineal-regular block w-full bg-black text-lg text-white caret-lime",
	"selection:bg-lime selection:text-black",
	"placeholder:font-lineal-light placeholder:text-white/50",
	"outline-[3px] outline-offset-0 outline-transparent",
	"transition-[outline-color] duration-200",
	"focus-visible:outline-white",
	"[&:-webkit-autofill]:[transition:background-color_9999s_ease-out_0s]",
	"[&:-webkit-autofill]:[-webkit-text-fill-color:var(--color-white)]",
	"disabled:cursor-wait disabled:opacity-60",
	"motion-reduce:transition-none",
].join(" ")

const INPUT_CLASS = `${FIELD_CLASS} h-14 rounded-xl px-5`

const TEXTAREA_CLASS = [
	FIELD_CLASS,
	"min-h-32 flex-1 resize-none rounded-xl px-5 py-4",
	"[scrollbar-color:var(--color-lime)_transparent] [scrollbar-width:thin]",
].join(" ")

const name = ref("")
const role = ref("")
const message = ref("")
const strokes = ref<Drawing>([])
const avatar = ref<string | null>(null)
const website = ref("")
const status = ref<"idle" | "sending" | "done">("idle")
const errorMessage = ref("")

const isSending = computed(() => status.value === "sending")
const avatarPreview = computed(() =>
	avatar.value ? `data:image/jpeg;base64,${avatar.value}` : null
)
const canSubmit = computed(
	() =>
		!isSending.value &&
		name.value.trim().length > 0 &&
		(message.value.trim().length > 0 || strokes.value.length > 0)
)

watch([name, role, message, avatar, () => strokes.value.length], () => {
	errorMessage.value = ""
})

async function onAvatarChange(event: Event) {
	const input = event.target as HTMLInputElement
	const file = input.files?.[0]
	input.value = ""
	if (!file) return

	errorMessage.value = ""
	if (!file.type.startsWith("image/") || file.size > MAX_AVATAR_SIZE) {
		errorMessage.value = t("note.form.errorAvatarSize")
		return
	}

	try {
		avatar.value = await resizeAvatar(file)
	} catch {
		errorMessage.value = t("note.form.errorAvatarRead")
	}
}

function focusNext(e: KeyboardEvent) {
	if (e.isComposing) return
	const target = e.target as HTMLInputElement
	const fields = [
		...target.form!.querySelectorAll<HTMLElement>(
			"input[name='name'], input[name='role'], textarea"
		),
	]
	fields[fields.indexOf(target) + 1]?.focus()
}

async function submit() {
	if (!canSubmit.value) return

	status.value = "sending"
	errorMessage.value = ""
	try {
		await $fetch("/api/testimonials", {
			method: "POST",
			timeout: 20_000,
			body: {
				name: name.value.trim(),
				role: role.value.trim() || undefined,
				message: message.value.trim() || undefined,
				drawing: strokes.value.length ? strokes.value : undefined,
				avatar: avatar.value ?? undefined,
				website: website.value,
			},
		})
		status.value = "done"
		emit("done")
	} catch {
		status.value = "idle"
		errorMessage.value = t("note.form.errorSend")
	}
}
</script>

<template>
	<Transition name="swap" mode="out-in">
		<div
			v-if="status === 'done'"
			key="done"
			class="flex flex-1 flex-col items-start justify-center gap-8 py-8"
		>
			<p
				class="font-lineal max-w-[18ch] text-[clamp(1.75rem,4.5vw,4rem)] leading-[1.05] text-balance text-black"
				role="status"
			>
				{{ t("note.form.done") }}
			</p>
			<UiAnimatedButton
				:label="t('note.form.back')"
				pill="black"
				bubble="black"
				text="white"
				icon="white"
				:nuxtlink="false"
				@click="emit('close')"
			/>
		</div>

		<form
			v-else
			key="form"
			class="flex flex-1 flex-col gap-6 lg:gap-8"
			:aria-busy="isSending"
			@submit.prevent="submit"
		>
			<div
				class="grid flex-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-8"
				:inert="isSending || undefined"
			>
				<div class="flex min-w-0 flex-col gap-5">
					<div
						class="grid shrink-0 gap-x-4 gap-y-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
						data-pop
					>
						<!-- Photo + nom -->
						<div class="flex items-end gap-3">
							<!-- Avatar -->
							<div class="group relative shrink-0">
								<label
									class="text-lime relative grid size-14 cursor-pointer place-items-center overflow-hidden rounded-full border-[3px] bg-black outline-[3px] outline-offset-0 outline-transparent transition-[outline-color,background-color] duration-200 has-focus-visible:outline-white motion-reduce:transition-none"
									:class="
										avatarPreview
											? 'border-black'
											: 'hover:bg-black-light border-transparent'
									"
								>
									<img
										v-if="avatarPreview"
										class="size-full object-cover"
										:src="avatarPreview"
										:alt="t('note.form.avatarPreview')"
									/>
									<svg
										v-else
										class="size-6"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										stroke-width="1.75"
										stroke-linecap="round"
										stroke-linejoin="round"
										aria-hidden="true"
									>
										<path
											d="M4 8.5A1.5 1.5 0 0 1 5.5 7h1.7a1 1 0 0 0 .8-.4l.8-1.2A1 1 0 0 1 9.6 5h4.8a1 1 0 0 1 .8.4l.8 1.2a1 1 0 0 0 .8.4h1.7A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Z"
										/>
										<circle cx="12" cy="13" r="3.25" />
									</svg>
									<span class="sr-only">{{
										avatar ? t("note.form.avatarChange") : t("note.form.avatarAdd")
									}}</span>
									<input
										class="sr-only"
										type="file"
										accept="image/jpeg,image/png,image/webp"
										:disabled="isSending"
										@change="onAvatarChange"
									/>
								</label>

								<button
									v-if="avatar"
									class="absolute -top-1 -right-1 grid size-6 place-items-center rounded-full bg-white text-black shadow-sm transition-[opacity,transform] duration-150 after:absolute after:-inset-2 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black motion-reduce:transition-none pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100"
									type="button"
									:aria-label="t('note.form.avatarRemove')"
									:disabled="isSending"
									@click="avatar = null"
								>
									<svg
										class="size-3"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										stroke-width="3"
										stroke-linecap="round"
										aria-hidden="true"
									>
										<path d="m6 6 12 12M18 6 6 18" />
									</svg>
								</button>
							</div>

							<label class="group flex min-w-0 flex-1 flex-col">
								<span :class="LABEL_CLASS">{{ t("note.form.nameLabel") }}</span>
								<input
									v-model="name"
									:class="INPUT_CLASS"
									type="text"
									name="name"
									maxlength="50"
									autocomplete="name"
									autocapitalize="words"
									enterkeyhint="next"
									:placeholder="t('note.form.namePlaceholder')"
									:disabled="isSending"
									required
									@keydown.enter.prevent="focusNext"
								/>
							</label>
						</div>

						<!-- Rôle -->
						<label class="group flex flex-col">
							<span :class="LABEL_CLASS">
								{{ t("note.form.roleLabel") }}
								<span class="text-black/40">{{ t("note.form.optional") }}</span>
							</span>
							<input
								v-model="role"
								:class="INPUT_CLASS"
								type="text"
								name="role"
								maxlength="80"
								autocomplete="organization-title"
								autocapitalize="sentences"
								enterkeyhint="next"
								:placeholder="t('note.form.rolePlaceholder')"
								:disabled="isSending"
								@keydown.enter.prevent="focusNext"
							/>
						</label>
					</div>

					<!-- Message -->
					<label class="group flex flex-1 flex-col" data-pop>
						<span class="mb-2.5 flex shrink-0 items-baseline justify-between gap-4 pr-5">
							<span :class="LABEL_TEXT_CLASS">{{ t("note.form.messageLabel") }}</span>
							<span
								v-if="message.length >= COUNTER_THRESHOLD"
								class="font-vg5000 text-xs text-black/70 tabular-nums"
							>
								{{ message.length }} / {{ MESSAGE_MAX }}
							</span>
						</span>
						<textarea
							v-model="message"
							:class="TEXTAREA_CLASS"
							name="message"
							autocapitalize="sentences"
							:maxlength="MESSAGE_MAX"
							:placeholder="t('note.form.messagePlaceholder')"
							:disabled="isSending"
						/>
					</label>
				</div>

				<!-- le pad de dessin -->
				<div class="flex min-w-0 flex-col" data-pop>
					<span :class="`${LABEL_TEXT_CLASS} mb-2.5 shrink-0`">
						{{ t("note.form.drawingLabel") }}
						<span class="text-black/40">{{ t("note.form.optional") }}</span>
					</span>

					<AboutTestimonialsDrawingPad v-model="strokes" class="flex-1 lg:min-h-64" />
				</div>
			</div>

			<!-- Honeypot -->
			<div class="sr-only" aria-hidden="true" inert>
				<input
					v-model="website"
					type="text"
					name="hp_x"
					tabindex="-1"
					autocomplete="off"
					data-1p-ignore
					data-lpignore="true"
				/>
			</div>

			<div
				class="before:bg-lime sticky bottom-0 z-10 flex shrink-0 items-center justify-between gap-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-screen before:-translate-x-1/2 before:border-t before:border-black/15 max-md:group-data-keyboard/overlay:py-2 md:static md:p-0 md:before:hidden"
				data-footer
				data-pop
			>
				<div class="min-w-0 flex-1">
					<p
						v-if="errorMessage"
						role="alert"
						class="font-vg5000 box-fit w-fit rounded-sm bg-black text-xs text-white"
					>
						{{ errorMessage }}
					</p>
					<p
						v-else
						class="font-vg5000 text-xs leading-snug text-black/70 max-md:group-data-keyboard/overlay:hidden"
					>
						{{ t("note.form.hint") }}
					</p>
				</div>
				<UiAnimatedButton
					type="submit"
					:label="isSending ? t('note.form.sending') : t('note.form.send')"
					pill="black"
					bubble="black"
					text="white"
					icon="white"
					:nuxtlink="false"
					:disabled="!canSubmit"
					:aria-disabled="!canSubmit"
					class="shrink-0 aria-disabled:opacity-60"
					:class="
						isSending ? 'aria-disabled:cursor-wait' : 'aria-disabled:cursor-not-allowed'
					"
				/>
			</div>
		</form>
	</Transition>
</template>

<style scoped>
.swap-enter-active,
.swap-leave-active {
	transition:
		opacity 0.25s ease,
		transform 0.25s ease;
}

.swap-enter-from {
	opacity: 0;
	transform: translateY(10px);
}

.swap-leave-to {
	opacity: 0;
	transform: translateY(-6px);
}

@media (prefers-reduced-motion: reduce) {
	.swap-enter-active,
	.swap-leave-active {
		transition: none;
	}
}
</style>

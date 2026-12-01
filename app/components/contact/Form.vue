<script lang="ts" setup>
type Status = "idle" | "loading" | "success" | "error"
type TextFieldName = "name" | "email" | "subject"
type FieldName = TextFieldName | "message" | "consent"

interface TextField {
	name: TextFieldName
	label: string
	type: "text" | "email"
	placeholder: string
	autocomplete: string
	autocapitalize: "words" | "sentences" | "off"
	maxlength: number
	/** Spans the full row on ≥ sm. */
	wide?: boolean
}

const MESSAGE_MIN = 10
const MESSAGE_MAX = 5000
/** The counter only shows up once the limit is getting close. */
const COUNTER_THRESHOLD = MESSAGE_MAX * 0.8
const SUCCESS_ACTION_DELAY = 0.6

/** DOM order, so the first invalid one is also the first one on screen. */
const FIELD_NAMES: readonly FieldName[] = [
	"name",
	"email",
	"subject",
	"message",
	"consent",
]
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const inputId = (name: FieldName) => `contact-${name}`
const errorId = (name: FieldName) => `contact-${name}-error`

const FIELDS: readonly TextField[] = [
	{
		name: "name",
		label: "Name",
		type: "text",
		placeholder: "What should I call you?",
		autocomplete: "name",
		autocapitalize: "words",
		maxlength: 100,
	},
	{
		name: "email",
		label: "Email",
		type: "email",
		placeholder: "Where can I reach you?",
		autocomplete: "email",
		autocapitalize: "off",
		maxlength: 200,
	},
	{
		name: "subject",
		label: "Subject",
		type: "text",
		placeholder: "What's on your mind?",
		autocomplete: "off",
		autocapitalize: "sentences",
		maxlength: 150,
		wide: true,
	},
]

/**
 * White fields, violet accents (caret, selection). Strokes are 3px outer rings glued to the
 * field: none at rest, violet-light on focus, black when invalid. Errors are small black tags
 * (w-fit + box-fit, so the text is optically centered in the tag), flush with the left edge
 * of their field.
 * Placeholder = Lineal Light, typed text = Lineal Regular (the variable font does the hierarchy).
 * Labels are indented to line up with the text inside the field.
 * Fixed height + natural line-height on purpose: never use `box-fit` / `text-fit` on form
 * controls, `text-box: trim-both` makes them clip ascenders and descenders.
 */
const LABEL_CLASS = [
	"font-vg5000 text-sm text-white/70",
	"transition-colors duration-200 group-focus-within:text-white motion-reduce:transition-none",
].join(" ")

const FIELD_CLASS = [
	"font-lineal-regular block w-full bg-white text-lg text-black caret-violet",
	"selection:bg-violet selection:text-white",
	"placeholder:font-lineal-light placeholder:text-gray-dark/70",
	// No stroke at rest. Thick outer ring glued to the field (no gap): violet-light on focus,
	// black when invalid. A white ring would melt into the white field. Focus wins while typing.
	"outline-[3px] outline-offset-0 outline-transparent",
	"transition-[outline-color] duration-200",
	"focus-visible:outline-violet-light",
	"aria-invalid:outline-black focus-visible:aria-invalid:outline-violet-light",
	// Browser autofill: keep it white, black text
	"[&:-webkit-autofill]:[transition:background-color_9999s_ease-out_0s]",
	"[&:-webkit-autofill]:[-webkit-text-fill-color:var(--color-black)]",
	"motion-reduce:transition-none",
].join(" ")

const INPUT_CLASS = `${FIELD_CLASS} h-14 rounded-xl px-5`

const TEXTAREA_CLASS = [
	FIELD_CLASS,
	"field-sizing-content max-h-80 min-h-44 resize-none rounded-xl px-5 py-4",
	"[scrollbar-color:var(--color-gray-dark)_transparent] [scrollbar-width:thin]",
].join(" ")

/** Height-animated slot: 0fr → 1fr reveals the message without a layout jump. */
const ERROR_SLOT_CLASS = [
	"grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
	"motion-reduce:transition-none",
].join(" ")
/** box-fit owns the padding and the line-height: no px-* / py-* / leading-* here. */
const ERROR_BASE_CLASS =
	"font-vg5000 box-fit w-fit rounded-sm bg-black text-xs text-white"
const ERROR_TEXT_CLASS = `${ERROR_BASE_CLASS} mt-3`

const ERROR_DEFAULT =
	"Your message didn't go through. Check your connection and try again."

const ERROR_MESSAGES: Partial<Record<number, string>> = {
	400: "Something looks off in the form. Check your fields and try again.",
	429: "Too many attempts. Please wait a few minutes and try again.",
}

const createForm = () => ({ name: "", email: "", subject: "", message: "", website: "" })

const form = reactive(createForm())
const consent = ref(false)
/** Errors stay hidden until the first submit attempt, then follow the fields live. */
const submitted = ref(false)
const status = ref<Status>("idle")
const sentName = ref("")
const errorMessage = ref(ERROR_DEFAULT)
const lockedHeight = ref<string>()

const isLoading = computed(() => status.value === "loading")

function emailError(value: string) {
	if (!value) return "I need an email to write back."
	return EMAIL_RE.test(value) ? "" : "That email doesn't look right."
}

const errors = computed<Record<FieldName, string>>(() => ({
	name: form.name.trim() ? "" : "Even a nickname works.",
	email: emailError(form.email.trim()),
	subject: form.subject.trim() ? "" : "Give it a short title.",
	message:
		form.message.trim().length >= MESSAGE_MIN
			? ""
			: `A little more, please. ${MESSAGE_MIN} characters minimum.`,
	consent: consent.value ? "" : "I need your OK to reply to you.",
}))

const errorOf = (name: FieldName) => (submitted.value ? errors.value[name] : "")
const invalidOf = (name: FieldName) => (errorOf(name) ? "true" : undefined)
const describedBy = (name: FieldName) => (errorOf(name) ? errorId(name) : undefined)

/** Keeps the last message around so it doesn't vanish while its slot is collapsing. */
const lastError = reactive<Record<FieldName, string>>({
	name: "",
	email: "",
	subject: "",
	message: "",
	consent: "",
})

watch(
	errors,
	(next) => {
		for (const key of FIELD_NAMES) if (next[key]) lastError[key] = next[key]
	},
	{ immediate: true }
)

// A server error is stale as soon as the person edits anything.
watch(
	() => [form.name, form.email, form.subject, form.message, consent.value],
	() => {
		if (status.value === "error") status.value = "idle"
	}
)

const { onEnter, onLeave, onCancel } = useStaggerSwap()

function focusField(name: FieldName) {
	document.getElementById(inputId(name))?.focus()
}

async function submit() {
	if (isLoading.value) return

	submitted.value = true

	const firstInvalid = FIELD_NAMES.find((key) => errors.value[key])

	if (firstInvalid) {
		focusField(firstInvalid)
		return
	}

	status.value = "loading"

	try {
		await $fetch("/api/contact", {
			method: "POST",
			body: { ...form },
			timeout: 15_000,
		})
		sentName.value = form.name.trim().split(/\s+/)[0] ?? ""
		Object.assign(form, createForm())
		submitted.value = false
		consent.value = false
		status.value = "success"
	} catch (error) {
		const code = (error as { statusCode?: number }).statusCode ?? 0

		errorMessage.value = ERROR_MESSAGES[code] ?? ERROR_DEFAULT
		status.value = "error"
	}
}

function onBeforeLeave(el: Element) {
	if (status.value === "success" && el instanceof HTMLElement) {
		lockedHeight.value = `${el.offsetHeight}px`
	}
}

function onEnterPane(el: Element, done: () => void) {
	el.querySelector<HTMLElement>(status.value === "success" ? "h2" : "input")?.focus({
		preventScroll: true,
	})
	onEnter(el, done)
}

function onAfterEnter() {
	if (status.value !== "success") lockedHeight.value = undefined
}
</script>

<template>
	<div class="flex flex-col" :style="{ minHeight: lockedHeight }">
		<Transition
			mode="out-in"
			:css="false"
			@before-leave="onBeforeLeave"
			@leave="onLeave"
			@enter="onEnterPane"
			@after-enter="onAfterEnter"
			@leave-cancelled="onCancel"
			@enter-cancelled="onCancel"
		>
			<div
				v-if="status === 'success'"
				key="success"
				class="flex flex-1 flex-col items-start justify-center gap-4"
			>
				<h2
					v-text-reveal="{ immediate: true, theme: 'black-light' }"
					data-motion="self"
					tabindex="-1"
					class="font-lineal text-4xl text-white outline-none sm:text-5xl"
				>
					Message sent!
				</h2>

				<p
					v-text-reveal="{ immediate: true, theme: 'black-light', delay: 0.15 }"
					data-motion="self"
					class="font-vg5000 text-sm text-white/70"
				>
					Thanks{{ sentName ? ` ${sentName}` : "" }}, I'll get back to you by email as
					soon as possible.
				</p>

				<button
					type="button"
					data-motion="soft"
					:data-motion-delay="SUCCESS_ACTION_DELAY"
					class="font-vg5000 text-sm text-white/70 underline underline-offset-4 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none"
					@click="status = 'idle'"
				>
					Send another message
				</button>
			</div>

			<form
				v-else
				key="form"
				novalidate
				aria-label="Contact form"
				:aria-busy="isLoading"
				class="flex flex-col gap-8"
				@submit.prevent="submit"
			>
				<div class="grid gap-x-4 gap-y-5 sm:grid-cols-2">
					<div
						v-for="field in FIELDS"
						:key="field.name"
						data-motion
						:class="{ 'sm:col-span-2': field.wide }"
						class="group flex flex-col"
					>
						<label :for="inputId(field.name)" :class="LABEL_CLASS" class="mb-2.5 pl-5">
							{{ field.label }}
						</label>
						<input
							:id="inputId(field.name)"
							v-model="form[field.name]"
							:type="field.type"
							:name="field.name"
							:autocomplete="field.autocomplete"
							:autocapitalize="field.autocapitalize"
							:spellcheck="field.type !== 'email'"
							:placeholder="field.placeholder"
							:maxlength="field.maxlength"
							:aria-invalid="invalidOf(field.name)"
							:aria-describedby="describedBy(field.name)"
							:class="INPUT_CLASS"
							enterkeyhint="next"
							required
						/>
						<div
							:class="[
								ERROR_SLOT_CLASS,
								errorOf(field.name) ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
							]"
						>
							<div class="min-h-0 overflow-hidden">
								<p
									:id="errorId(field.name)"
									:aria-hidden="!errorOf(field.name)"
									:class="ERROR_TEXT_CLASS"
								>
									{{ lastError[field.name] }}
								</p>
							</div>
						</div>
					</div>

					<div data-motion class="group flex flex-col sm:col-span-2">
						<div class="mb-2.5 flex items-baseline justify-between gap-4 px-5">
							<label :for="inputId('message')" :class="LABEL_CLASS">Message</label>
							<span
								v-if="form.message.length >= COUNTER_THRESHOLD"
								class="font-vg5000 text-xs text-white/70 tabular-nums"
							>
								{{ form.message.length }} / {{ MESSAGE_MAX }}
							</span>
						</div>
						<textarea
							:id="inputId('message')"
							v-model="form.message"
							name="message"
							placeholder="Sell me your dream!"
							rows="6"
							autocomplete="off"
							autocapitalize="sentences"
							:minlength="MESSAGE_MIN"
							:maxlength="MESSAGE_MAX"
							:aria-invalid="invalidOf('message')"
							:aria-describedby="describedBy('message')"
							:class="TEXTAREA_CLASS"
							required
							@keydown.meta.enter.prevent="submit"
							@keydown.ctrl.enter.prevent="submit"
						/>
						<div
							:class="[
								ERROR_SLOT_CLASS,
								errorOf('message') ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
							]"
						>
							<div class="min-h-0 overflow-hidden">
								<p
									:id="errorId('message')"
									:aria-hidden="!errorOf('message')"
									:class="ERROR_TEXT_CLASS"
								>
									{{ lastError.message }}
								</p>
							</div>
						</div>
					</div>
				</div>

				<div class="absolute left-[-9999px]" aria-hidden="true" inert>
					<input
						v-model="form.website"
						type="text"
						name="website"
						tabindex="-1"
						autocomplete="off"
					/>
				</div>

				<div class="grid gap-x-6 sm:grid-cols-[1fr_auto]">
					<label
						data-motion
						class="font-vg5000 flex max-w-xs cursor-pointer items-start gap-3 justify-self-start text-xs leading-snug text-white/70 transition-colors duration-200 hover:text-white motion-reduce:transition-none sm:col-start-1 sm:row-start-1 sm:self-center"
					>
						<span class="group relative mt-px flex size-5 shrink-0">
							<input
								:id="inputId('consent')"
								v-model="consent"
								type="checkbox"
								name="consent"
								:aria-invalid="invalidOf('consent')"
								:aria-describedby="describedBy('consent')"
								class="peer size-full cursor-pointer appearance-none rounded-md border-2 border-white/40 bg-transparent outline-2 outline-offset-2 outline-transparent transition-[background-color,border-color,outline-color] duration-200 checked:border-white checked:bg-white hover:border-white/80 focus-visible:outline-white aria-invalid:border-black hover:aria-invalid:border-black motion-reduce:transition-none"
								required
							/>
							<svg
								class="text-violet pointer-events-none absolute inset-0 m-auto size-3 opacity-0 transition-opacity peer-checked:opacity-100 motion-reduce:transition-none"
								viewBox="0 0 12 12"
								fill="none"
								aria-hidden="true"
							>
								<path
									d="M2 6.5 4.75 9 10 3"
									pathLength="1"
									stroke="currentColor"
									stroke-width="1.75"
									stroke-linecap="round"
									stroke-linejoin="round"
									class="transition-[stroke-dashoffset] delay-100 duration-300 ease-out [stroke-dasharray:1] [stroke-dashoffset:1] group-has-checked:[stroke-dashoffset:0] motion-reduce:transition-none"
								/>
							</svg>
						</span>
						I agree to the use of my personal data to process my inquiry.
					</label>

					<div
						:class="[
							ERROR_SLOT_CLASS,
							errorOf('consent') ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
						]"
						class="sm:col-start-1 sm:row-start-2"
					>
						<div class="min-h-0 overflow-hidden">
							<p
								:id="errorId('consent')"
								:aria-hidden="!errorOf('consent')"
								:class="ERROR_TEXT_CLASS"
							>
								{{ lastError.consent }}
							</p>
						</div>
					</div>

					<div
						data-motion
						class="mt-6 justify-self-end sm:col-start-2 sm:row-start-1 sm:mt-0 sm:self-center"
					>
						<UiAnimatedButton
							type="submit"
							pill="white"
							bubble="white"
							text="violet"
							icon="violet"
							:nuxtlink="false"
							:label="isLoading ? 'Sending…' : 'Send message'"
							:aria-disabled="isLoading"
							class="aria-disabled:cursor-wait aria-disabled:opacity-60"
						/>
					</div>
				</div>

				<Transition
					enter-active-class="transition duration-300 ease-out motion-reduce:transition-none"
					enter-from-class="scale-95 opacity-0"
					leave-active-class="transition duration-200 motion-reduce:transition-none"
					leave-to-class="scale-95 opacity-0"
				>
					<p
						v-if="status === 'error'"
						role="alert"
						:class="ERROR_BASE_CLASS"
						class="origin-left"
					>
						{{ errorMessage }}
					</p>
				</Transition>
			</form>
		</Transition>
	</div>
</template>

<script setup lang="ts">
import type { SourceLocale, Translations } from "~/utils/testimonial-translation"

const props = defineProps<{
	message: string | null
	translations?: Translations | null
	disabled?: boolean
}>()
const source = defineModel<SourceLocale | null>({ required: true })

const { t } = useI18n()
const name = useId()
const options = [
	{ value: "fr", label: "FR" },
	{ value: "en", label: "EN" },
	{ value: null, label: "?" },
] as const

const activeIndex = computed(() => {
	const index = options.findIndex((option) => option.value === source.value)
	return index === -1 ? 2 : index
})

const status = computed(() => {
	if (!source.value) return t("admin.source.unset")
	const other = source.value === "fr" ? "en" : "fr"
	const item = {
		message: props.message,
		translations: props.translations,
		source_locale: source.value,
	}
	const key = availableTranslation(item, other) ? "shown" : "missing"
	return t(`admin.source.${key}`, { lang: other.toUpperCase() })
})

function guard(event: Event) {
	if (props.disabled) event.preventDefault()
}
</script>

<template>
	<fieldset class="shrink-0 border-t border-white/10 pt-4" :aria-disabled="disabled">
		<legend class="sr-only">{{ t("admin.source.label") }}</legend>

		<div class="flex items-center justify-between gap-3">
			<span class="font-vg5000 text-fit text-xs text-white/50" aria-hidden="true">
				{{ t("admin.source.label") }}
			</span>

			<div class="relative grid grid-cols-3 rounded-xl bg-black p-1">
				<span
					class="pointer-events-none absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-lg bg-white transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
					:style="{ transform: `translateX(${activeIndex * 100}%)` }"
					aria-hidden="true"
				/>
				<label
					v-for="option in options"
					:key="option.label"
					class="relative select-none"
					:class="disabled ? 'cursor-wait' : 'cursor-pointer'"
				>
					<input
						v-model="source"
						class="peer sr-only"
						type="radio"
						:name="name"
						:value="option.value"
						:aria-label="option.value ? undefined : t('admin.source.none')"
						@click="guard"
					/>
					<span
						class="font-vg5000 grid h-9 w-12 place-items-center rounded-lg text-xs text-white/50 transition-colors duration-300 peer-checked:text-black peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white peer-not-checked:hover:text-white motion-reduce:transition-none"
					>
						<span class="text-fit">{{ option.label }}</span>
					</span>
				</label>
			</div>
		</div>

		<p class="text-fit mt-3 text-xs text-white/40" role="status">{{ status }}</p>
	</fieldset>
</template>

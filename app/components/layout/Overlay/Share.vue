<script lang="ts" setup>
defineProps<{
	title: string
}>()

const LABELS = ["copy", "native", "copied", "failed"] as const

const { t } = useI18n()
const { native, status, share } = useShareLink()

const current = computed(() => {
	if (status.value !== "idle") return status.value
	return native.value ? "native" : "copy"
})
</script>

<template>
	<div class="flex items-baseline justify-between gap-6 border-t border-current/20 pt-6">
		<span class="font-vg5000 text-xs tracking-widest uppercase opacity-55">
			{{ t("share.label") }}
		</span>

		<button
			type="button"
			class="group relative grid cursor-pointer justify-items-end text-sm outline-none after:absolute after:-inset-3 focus-visible:ring-1 focus-visible:ring-current"
			@click="share(title)"
		>
			<span
				v-for="label in LABELS"
				:key="label"
				class="underline decoration-current/40 underline-offset-4 transition-[opacity,translate,visibility,text-decoration-color] duration-300 ease-out [grid-area:1/1] group-hover:decoration-current motion-reduce:transition-none"
				:class="
					label === current
						? 'visible translate-y-0 opacity-100'
						: 'invisible translate-y-1 opacity-0'
				"
			>
				{{ t(`share.${label}`) }}
			</span>
		</button>

		<span role="status" class="sr-only">
			{{ status === "idle" ? "" : t(`share.${status}`) }}
		</span>
	</div>
</template>

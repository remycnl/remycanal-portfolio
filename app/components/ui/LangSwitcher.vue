<script setup lang="ts">
withDefaults(defineProps<{ variant?: "desktop" | "mobile" }>(), {
	variant: "desktop",
})

const emit = defineEmits<{ navigate: [] }>()

const { t, locale, locales } = useI18n()
const switchLocalePath = useSwitchLocalePath()

const mobileFont = "font-lineal-heavy text-4xl leading-none text-white sm:text-5xl"

type LocaleCode = typeof locale.value

const items = computed(() =>
	(locales.value as { code: LocaleCode; name?: string; language?: string }[]).map(
		(l) => ({
			code: l.code,
			label: l.code.toUpperCase(),
			name: l.name ?? l.code,
			lang: l.language ?? l.code,
			active: l.code === locale.value,
		})
	)
)
</script>

<template>
	<!-- Mobile -->
	<div
		v-if="variant === 'mobile'"
		role="group"
		:aria-label="t('nav.language')"
		class="relative inline-flex items-center gap-4 uppercase select-none"
	>
		<template v-for="(item, i) in items" :key="item.code">
			<span
				v-if="i > 0"
				class="font-vg5000 text-[10px] leading-none text-white"
				aria-hidden="true"
			>
				/
			</span>

			<span v-if="item.active" :lang="item.lang" aria-current="true">
				<UiOutlineText :text="item.label" :active="true" :font-class="mobileFont" />
			</span>

			<NuxtLink
				v-else
				:to="switchLocalePath(item.code)"
				:hreflang="item.code"
				:lang="item.lang"
				:aria-label="item.name"
				class="inline-block transition-[transform,opacity] duration-150 active:scale-90 active:opacity-50"
				@click="emit('navigate')"
			>
				<UiOutlineText :text="item.label" :active="false" :font-class="mobileFont" />
			</NuxtLink>
		</template>
	</div>

	<!-- Desktop -->
	<div
		v-else
		role="group"
		:aria-label="t('nav.language')"
		class="font-lineal-bold flex items-center gap-2 tracking-wide uppercase select-none"
	>
		<template v-for="(item, i) in items" :key="item.code">
			<span v-if="i > 0" class="text-white/30" aria-hidden="true">/</span>

			<span v-if="item.active" class="text-lime" :lang="item.lang" aria-current="true">
				{{ item.label }}
			</span>

			<NuxtLink
				v-else
				v-roll-hover
				:to="switchLocalePath(item.code)"
				:hreflang="item.code"
				:lang="item.lang"
				:aria-label="item.name"
				class="hover:text-lime focus-visible:text-lime relative block text-white/60 transition-[color,transform] duration-300 active:scale-95"
			>
				{{ item.label }}
			</NuxtLink>
		</template>
	</div>
</template>

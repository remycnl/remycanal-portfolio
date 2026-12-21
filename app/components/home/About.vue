<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
</script>

<template>
	<section
		data-drag-bounds
		class="section-p-xy font-lineal-medium bg-grid-black relative flex justify-center bg-black"
	>
		<UiGridBeams theme="black" />
		<div
			class="top-edge left-edge absolute mt-2 ml-2 flex items-baseline-last justify-center gap-4"
		>
			<p
				v-text-reveal="{ theme: 'violet' }"
				class="font-vg5000 text-fit text-gray-dark text-end text-sm md:text-lg"
			>
				{{ t("home.about.location") }}
			</p>
			<UiShapeStripes data-reveal-follow class="text-violet h-3 w-3 md:h-5 md:w-5" />
		</div>
		<div
			class="py-section text-gray-dark relative max-w-6xl text-center text-2xl lg:text-5xl"
		>
			<div class="max-w-xl lg:max-w-6xl">
				<h2 v-text-reveal="{ theme: 'violet', singlePhrase: true }">
					<i18n-t scope="global" keypath="home.about.intro" tag="span">
						<template #name>
							<span class="text-white">Rémy Canal</span>
						</template>
					</i18n-t>
					<br />

					<i18n-t
						scope="global"
						keypath="home.about.bring"
						tag="span"
						class="mt-6 inline-block"
					>
						<template #design>
							<span class="text-white">{{ t("home.about.design") }}</span>
						</template>
						<template #code>
							<span class="text-white">{{ t("home.about.code") }}</span>
						</template>
						<template #motion>
							<span class="text-white">{{ t("home.about.motion") }}</span>
						</template>
					</i18n-t>
				</h2>
			</div>
		</div>
		<div class="absolute bottom-0 left-1/2 z-20 -translate-x-1/2 translate-y-1/2">
			<UiAnimatedButton
				pop
				pop-start="top 90%"
				:label="t('home.about.button')"
				:to="localePath('/about')"
				pill="violet"
				bubble="violet"
				text="white"
				icon="white"
				size="large"
			/>
		</div>
	</section>
</template>

<template>
	<section
		class="section-p-xy relative overflow-clip pt-20 text-white lg:pt-80"
		aria-labelledby="who-i-am-title"
	>
		<div class="flex justify-end md:justify-start">
			<h2
				id="who-i-am-title"
				class="font-lineal-black text-[clamp(2.25rem,8.5vw,10rem)] leading-[0.82] font-normal tracking-[-0.035em] uppercase"
			>
				<span
					v-for="line in lines"
					:key="line.key"
					class="who-line block w-fit whitespace-nowrap"
					:class="line.muted ? 'text-gray-dark' : 'text-white'"
					:style="{ '--indent': `${line.indent}vw`, '--shift': `${line.shift}vw` }"
				>
					{{ t(line.key) }}{{ " " }}
				</span>
			</h2>
		</div>

		<div class="mt-20 grid items-end gap-y-14 md:grid-cols-12 lg:gap-x-8">
			<figure class="who-figure w-3/4 md:col-span-5 md:col-start-2 md:w-full">
				<div class="who-photo group relative aspect-3/4 overflow-hidden">
					<NuxtImg
						src="/img/remy.jpeg"
						:alt="t('about.who.alt')"
						width="1512"
						height="2016"
						sizes="75vw md:40vw"
						format="webp"
						:quality="85"
						loading="lazy"
						decoding="async"
						class="who-photo-img size-full object-cover grayscale transition-[filter,scale] duration-700 ease-out group-hover:scale-[1.03] group-hover:grayscale-0"
					/>
				</div>
				<figcaption
					class="text-gray-dark mt-3 flex justify-between text-xs tracking-widest uppercase"
				>
					<span v-text-reveal>// Rémy Canal</span>
					<span v-text-reveal>{{ t("about.who.caption") }}</span>
				</figcaption>
			</figure>

			<div
				class="max-w-[42ch] text-lg leading-snug md:col-span-4 md:col-start-9 md:text-xl"
			>
				<span
					class="font-vg5000 box-fit bg-black-light text-lime mb-6 inline-block w-fit rounded-sm text-xs [--fit-x:1em] [--fit-y:0.6em] sm:text-sm"
					v-text-reveal="{ theme: 'white' }"
				>
					{{ t("about.who.tag") }}
				</span>
				<div v-text-reveal>
					<p>{{ t("about.who.p1") }}</p>
					<p class="mt-5">{{ t("about.who.p2") }}</p>
					<p class="mt-5">{{ t("about.who.p3") }}</p>
					<p class="mt-5">{{ t("about.who.p4") }}</p>
				</div>
				<UiAnimatedButton
					data-reveal-follow
					:to="localePath('/contact')"
					:label="t('about.who.contact')"
					size="medium"
					pill="white"
					text="black"
					bubble="lime"
					icon="black"
					class="mt-10"
				/>
			</div>
		</div>
	</section>
</template>

<script lang="ts" setup>
interface Line {
	/** Clé i18n du texte de la ligne. */
	key: string
	indent: number
	shift: number
	muted: boolean
}

const { t } = useI18n()
const localePath = useLocalePath()

const lines: Line[] = [
	{ key: "about.who.line1", indent: 0, shift: -2, muted: false },
	{ key: "about.who.line2", indent: 14, shift: 3, muted: false },
	{ key: "about.who.line3", indent: 4, shift: -1.5, muted: true },
	{ key: "about.who.line4", indent: 22, shift: 2.5, muted: true },
]
</script>

<style scoped>
.who-line {
	margin-left: calc(var(--indent) * 0.35);
}

@media (min-width: 768px) {
	.who-line {
		margin-left: var(--indent);
	}
}

@media (prefers-reduced-motion: no-preference) {
	@supports (animation-timeline: view()) {
		.who-line {
			animation: who-line-slide cubic-bezier(0.22, 1, 0.36, 1) both;
			animation-timeline: view();
			animation-range: cover 0% cover 70%;
		}

		.who-photo {
			animation: who-photo-reveal cubic-bezier(0.22, 1, 0.36, 1) both;
			animation-timeline: view();
			animation-range: entry 0% entry 80%;
		}

		.who-photo-img {
			animation: who-photo-zoom cubic-bezier(0.22, 1, 0.36, 1) both;
			animation-timeline: view();
			animation-range: entry 0% cover 50%;
		}
	}
}

@keyframes who-line-slide {
	from {
		transform: translateX(var(--shift));
	}
	to {
		transform: translateX(0);
	}
}

@keyframes who-photo-reveal {
	from {
		clip-path: inset(100% 0 0 0);
	}
	to {
		clip-path: inset(0 0 0 0);
	}
}

@keyframes who-photo-zoom {
	from {
		transform: scale(1.35);
	}
	to {
		transform: scale(1);
	}
}
</style>

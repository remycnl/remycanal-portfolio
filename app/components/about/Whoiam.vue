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
					:key="line.text"
					class="who-line block w-fit whitespace-nowrap"
					:class="line.muted ? 'text-gray-dark' : 'text-white'"
					:style="{ '--indent': `${line.indent}vw`, '--shift': `${line.shift}vw` }"
				>
					{{ line.text }}{{ " " }}
				</span>
			</h2>
		</div>

		<div class="mt-20 grid items-end gap-y-14 md:grid-cols-12 lg:gap-x-8">
			<!-- Portrait : cadre vertical, révélé au scroll, N&B qui passe en couleur au hover -->
			<figure class="who-figure w-3/4 md:col-span-5 md:col-start-2 md:w-full">
				<div class="who-photo group relative aspect-3/4 overflow-hidden">
					<NuxtImg
						src="/img/remy.jpeg"
						alt="Portrait of Rémy Canal, creative developer and designer"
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
					<span v-text-reveal>// French</span>
				</figcaption>
			</figure>

			<div
				class="max-w-[42ch] text-lg leading-snug md:col-span-4 md:col-start-9 md:text-xl"
			>
				<!-- Le reveal ne couvre que les paragraphes : le bouton est un frère
				     (data-reveal-follow) qui apparaît quand le texte démarre. -->
				<div v-text-reveal>
					<p>
						I'm Rémy. I design the interface, write the code behind it, then fix whatever
						the code did to my design.
					</p>
					<p class="mt-5">
						Based in Lyon, on the Awwwards Young Jury, and always happy to meet people and
						work on something cool.
					</p>
					<p class="mt-5">
						I studied at Epitech and spent a year in Dublin, experiences that shaped the
						way I design and build things today. I adapt to every project, and my priority
						is always to create something you and your clients genuinely love.
					</p>
					<p class="mt-5">Oh, and I like to add a bit of craziness in it.</p>
				</div>
				<UiAnimatedButton
					data-reveal-follow
					to="/contact"
					label="Contact me"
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
	text: string
	/** Décalage horizontal de la ligne, en vw */
	indent: number
	/** Écart de départ sur X, en vw : le signe donne le sens, la valeur donne la sensibilité. */
	shift: number
	muted: boolean
}

const lines: Line[] = [
	{ text: "I make things", indent: 0, shift: -2, muted: false },
	{ text: "look cool,", indent: 14, shift: 3, muted: false },
	{ text: "then make", indent: 4, shift: -1.5, muted: true },
	{ text: "them work.", indent: 22, shift: 2.5, muted: true },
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

/* Chaque ligne glisse vers sa place en ralentissant, puis s'immobilise. */
@media (prefers-reduced-motion: no-preference) {
	@supports (animation-timeline: view()) {
		.who-line {
			animation: who-line-slide cubic-bezier(0.22, 1, 0.36, 1) both;
			animation-timeline: view();
			animation-range: cover 0% cover 70%;
		}

		/* Le cadre se dévoile de bas en haut, l'image dézoome en même temps. */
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

<script setup lang="ts">
import TestimonialCard, { type Testimonial } from "./TestimonialCard.vue"
import TestimonialForm from "./TestimonialForm.vue"
import UiAnimatedButton from "~/components/ui/AnimatedButton.vue"
import { useStaggerCarousel } from "~/composables/useStaggerCarousel"

/** `card` : fond + texte de la carte. `avatar` : pastille d'initiales (couleur complémentaire, quand il n'y a pas de photo). */
const themes = [
	{ card: "bg-lime text-black", avatar: "bg-lime-dark text-black" },
	{ card: "bg-violet text-white", avatar: "bg-violet-light text-black" },
	{ card: "bg-white text-black", avatar: "bg-gray-dark text-white" },
	{ card: "bg-black-light text-white", avatar: "bg-gray-dark text-white" },
]

const {
	data: testimonials,
	error,
	status,
} = useFetch<Testimonial[]>("/api/testimonials", {
	server: false,
	default: () => [],
})

/* ───────────────────────── Carrousel ───────────────────────── */

const viewport = ref<HTMLElement | null>(null)
const track = ref<HTMLElement | null>(null)
const bar = ref<HTMLElement | null>(null)

const {
	dragging,
	canBack,
	canForward,
	ready,
	go,
	onPointerDown,
	onPointerMove,
	onPointerUp,
	onWheel,
} = useStaggerCarousel(viewport, track, bar, () => testimonials.value.length)

/** Boutons de navigation, dans l'ordre d'apparition. */
const controls = [
	{ label: "Previous testimonial", direction: -1, path: "M19 12H5m6-6-6 6 6 6" },
	{ label: "Next testimonial", direction: 1, path: "M5 12h14m-6-6 6 6-6 6" },
] as const

/* ───────────────────────── Overlay ───────────────────────── */

const dialog = ref<HTMLDialogElement | null>(null)
const formOpen = ref(false)

let locked = false
let savedOverflow = ""
let savedPadding = ""

/** Fige la page derrière l'overlay (sans décalage de mise en page quand la scrollbar disparaît). */
function lockScroll() {
	if (locked) return
	const root = document.documentElement
	const gap = window.innerWidth - root.clientWidth
	savedOverflow = root.style.overflow
	savedPadding = root.style.paddingRight
	root.style.overflow = "hidden"
	if (gap > 0) root.style.paddingRight = `${gap}px`
	locked = true
}

function unlockScroll() {
	if (!locked) return
	const root = document.documentElement
	root.style.overflow = savedOverflow
	root.style.paddingRight = savedPadding
	locked = false
}

async function openForm() {
	formOpen.value = true
	await nextTick()
	if (dialog.value && !dialog.value.open) {
		lockScroll()
		dialog.value.showModal()
	}
}

function closeForm() {
	dialog.value?.close()
}

function onDialogClose() {
	formOpen.value = false
	unlockScroll()
}

onBeforeUnmount(unlockScroll)
</script>

<template>
	<!-- overflow-x-clip : le carrousel déborde du container jusqu'aux bords de l'écran sans créer de scroll horizontal -->
	<section
		id="testimonials"
		class="testimonials p-edge py-section overflow-x-clip [--gap:1rem] sm:[--gap:1.25rem]"
		aria-labelledby="testimonials-title"
	>
		<header class="mb-10 flex flex-wrap items-end justify-between gap-6">
			<div class="flex flex-col items-start">
				<span
					class="font-vg5000 box-fit bg-black-light text-lime mb-6 inline-block w-fit rounded-sm text-xs [--fit-x:1em] [--fit-y:0.6em] sm:text-sm"
					v-text-reveal="{ theme: 'white' }"
				>
					Testimonials
				</span>
				<h2
					id="testimonials-title"
					class="font-lineal-black max-w-3xl text-[clamp(2.25rem,8.5vw,10rem)] leading-[0.82] font-normal tracking-[-0.035em] text-white uppercase"
				>
					What people say about me...
				</h2>
			</div>
			<UiAnimatedButton
				label="Leave a note"
				size="small"
				pill="white"
				bubble="white"
				text="violet"
				icon="violet"
				:nuxtlink="false"
				@click="openForm"
			/>
		</header>

		<p
			v-if="status === 'pending'"
			class="font-vg5000 text-sm text-white/60"
			aria-live="polite"
		>
			Loading testimonials…
		</p>
		<p v-else-if="error" class="font-vg5000 text-sm text-white/60" role="status">
			Testimonials are temporarily unavailable.
		</p>
		<p v-else-if="!testimonials.length" class="font-vg5000 text-sm text-white/60">
			No notes yet. Leave the first one.
		</p>

		<!--
			Le wrapper a la largeur du container du site (cqw = sa largeur).
			Le viewport en sort de 50cqw - 50vw de chaque côté pour toucher les bords de l'écran,
			et le padding de la piste ramène la première carte sur la marge du site.
			Rien ne scrolle nativement côté carrousel (overflow-hidden) : aucune scrollbar.
		-->
		<div v-else class="@container">
			<div
				ref="viewport"
				class="focus-visible:outline-lime mx-[calc(50cqw-50vw)] -mt-6 -mb-20 touch-pan-y overflow-hidden pt-6 pb-20 select-none focus-visible:outline-2 focus-visible:-outline-offset-2"
				:class="dragging ? 'cursor-grabbing' : 'pointer-fine:cursor-grab'"
				role="region"
				aria-roledescription="carousel"
				aria-label="Testimonials"
				tabindex="0"
				@pointerdown="onPointerDown"
				@pointermove="onPointerMove"
				@pointerup="onPointerUp"
				@pointercancel="onPointerUp"
				@wheel="onWheel"
				@keydown.left.prevent="go(-1)"
				@keydown.right.prevent="go(1)"
				@dragstart.prevent
			>
				<ul
					ref="track"
					class="flex w-max gap-(--gap) px-[calc(50vw-50cqw)] will-change-transform"
				>
					<li
						v-for="(testimonial, index) in testimonials"
						:key="testimonial.id"
						class="w-[min(86cqw,26rem)] shrink-0 @2xl:w-[calc((100cqw-var(--gap))/2)] @5xl:w-[calc((100cqw-2*var(--gap))/3)]"
						role="group"
						aria-roledescription="slide"
						:aria-label="`${index + 1} of ${testimonials.length}`"
					>
						<TestimonialCard
							:testimonial="testimonial"
							:theme="themes[index % themes.length]!"
						/>
					</li>
				</ul>
			</div>

			<!-- Contrôles : une fois les cartes posées, la ligne se déploie puis les boutons arrivent un par un -->
			<div
				v-show="canBack || canForward"
				class="mt-10 flex items-center gap-6"
				:class="!ready && 'pointer-events-none'"
			>
				<div
					class="h-0.5 flex-1 origin-left overflow-hidden rounded-full bg-white/15 transition-transform duration-1400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
					:class="ready ? 'scale-x-100' : 'scale-x-0'"
					aria-hidden="true"
				>
					<span ref="bar" class="bg-lime block h-full origin-left scale-x-0" />
				</div>
				<div class="flex gap-2">
					<div
						v-for="(control, i) in controls"
						:key="control.label"
						class="transition-[opacity,translate,scale] duration-700 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none"
						:class="
							ready
								? 'translate-y-0 scale-100 opacity-100'
								: 'translate-y-3 scale-50 opacity-0'
						"
						:style="{ transitionDelay: ready ? `${500 + i * 160}ms` : '0ms' }"
					>
						<button
							class="focus-visible:outline-lime enabled:hover:border-lime enabled:hover:text-lime grid size-11 place-items-center rounded-full border border-white/25 text-white transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-30 motion-reduce:transition-none"
							type="button"
							:aria-label="control.label"
							:disabled="control.direction < 0 ? !canBack : !canForward"
							@click="go(control.direction)"
						>
							<svg
								class="size-5"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="1.5"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								<path :d="control.path" />
							</svg>
						</button>
					</div>
				</div>
			</div>
		</div>

		<!-- data-lenis-prevent + wheel.stop : l'overlay garde le scroll (smooth scroll global compris) -->
		<dialog
			ref="dialog"
			data-lenis-prevent
			class="bg-black-light m-auto max-h-[min(92svh,52rem)] w-[min(94vw,40rem)] flex-col overflow-hidden overscroll-contain rounded-[1.75rem] border border-white/10 p-0 text-white shadow-[0_2rem_6rem_-1rem_rgb(0_0_0/0.6)] backdrop:bg-black/80 backdrop:backdrop-blur-md open:flex open:animate-[testimonial-dialog-in_240ms_cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:open:animate-none"
			aria-labelledby="testimonial-dialog-title"
			@close="onDialogClose"
			@click.self="closeForm"
			@wheel.stop.passive
		>
			<TestimonialForm
				v-if="formOpen"
				title-id="testimonial-dialog-title"
				@close="closeForm"
			/>
		</dialog>
	</section>
</template>

<!-- Non scoped : Vue renomme les @keyframes d'un <style scoped>, ce qui casserait `animate-[testimonial-dialog-in_...]`. -->
<style>
@keyframes testimonial-dialog-in {
	from {
		transform: translateY(1rem) scale(0.98);
		opacity: 0;
	}
	to {
		transform: translateY(0) scale(1);
		opacity: 1;
	}
}
</style>

<script setup lang="ts">
const props = withDefaults(
	defineProps<{
		message: string
		hoverMessage: string
		to: string
		icon?: string
		delay?: number
	}>(),
	{ delay: 0.2 }
)

const SAFETY_TIMEOUT_MS = 6000

const { gsap } = useGsap()
const fontsReady = useFontsReady()

const root = ref<HTMLElement | null>(null)
const iconEl = ref<HTMLElement | null>(null)
const textEl = ref<HTMLElement | null>(null)

let tl: ReturnType<typeof gsap.timeline> | undefined
let disposed = false

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

async function preloadIcon() {
	if (!props.icon) return
	const img = new Image()
	img.src = props.icon
	await img.decode().catch(() => {})
}

async function whenPageIsReady() {
	await Promise.race([
		(async () => {
			await Promise.all([waitForFontsReady(fontsReady), waitForAppReady(), preloadIcon()])
			await waitForPageTransition()
		})(),
		sleep(SAFETY_TIMEOUT_MS),
	])
	await sleep(props.delay * 1000)
}

function pop() {
	const el = root.value
	if (!el) return

	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
		tl = gsap.timeline().to(el, { autoAlpha: 1, duration: 0.4, ease: "power1.out" })
		return
	}

	const parts = [el, iconEl.value, textEl.value].filter(Boolean) as HTMLElement[]
	gsap.set(parts, { willChange: "transform, opacity" })

	tl = gsap.timeline({
		defaults: { ease: "expo.out" },
		onComplete: () => {
			gsap.set(parts, { clearProps: "transform,willChange" })
		},
	})

	tl.fromTo(
		el,
		{ autoAlpha: 0, y: 40, scale: 0.8 },
		{ autoAlpha: 1, y: 0, scale: 1, duration: 1.3 }
	)

	if (iconEl.value) {
		tl.fromTo(
			iconEl.value,
			{ scale: 0.4, rotation: -24 },
			{ scale: 1, rotation: 0, duration: 1.1, ease: "back.out(2.6)" },
			0.12
		)
	}

	if (textEl.value) {
		tl.fromTo(
			textEl.value,
			{ autoAlpha: 0, x: -12 },
			{ autoAlpha: 1, x: 0, duration: 1 },
			0.18
		)
	}
}

onMounted(async () => {
	await whenPageIsReady()
	if (!disposed) pop()
})

onBeforeUnmount(() => {
	disposed = true
	tl?.kill()
})
</script>

<template>
	<div
		ref="root"
		class="pointer-events-none invisible absolute right-5 bottom-5 z-50 origin-bottom-right opacity-0"
	>
		<NuxtLink
			:to="to"
			class="group border-black-light font-vg5000 pointer-events-auto inline-flex max-w-[calc(100vw-2.5rem)] cursor-pointer touch-manipulation items-center gap-2.5 rounded-lg border bg-black text-[0.9375rem] text-white no-underline transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] outline-none select-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-white/60 active:scale-[0.95] active:duration-100 active:ease-out motion-reduce:transition-none motion-reduce:active:scale-100"
			:class="icon ? 'p-1.5 pr-4' : 'px-4 py-3'"
		>
			<span
				v-if="icon"
				ref="iconEl"
				class="bg-black-light grid size-9 shrink-0 place-items-center rounded-md p-2"
				aria-hidden="true"
			>
				<img
					:src="icon"
					alt=""
					width="20"
					height="20"
					decoding="async"
					class="block size-full object-contain"
				/>
			</span>

			<span ref="textEl" class="my-[-0.35em] grid overflow-clip">
				<span
					class="text-fit col-start-1 row-start-1 block py-[0.35em] whitespace-nowrap transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none"
				>
					{{ message }}
				</span>
				<span
					class="col-start-1 row-start-1 flex translate-y-full items-center justify-between gap-4 py-[0.35em] whitespace-nowrap transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-reduce:transition-none"
					aria-hidden="true"
				>
					<span class="text-fit">{{ hoverMessage }}</span>
					<span class="text-fit">→</span>
				</span>
			</span>
		</NuxtLink>
	</div>
</template>

<template>
	<section ref="sectionRoot" class="section-p-xy relative">
		<div
			class="border-gray-dark/50 grid grid-cols-1 border-t border-l sm:grid-cols-2 lg:grid-cols-6 lg:grid-rows-[minmax(300px,auto)_minmax(300px,auto)_minmax(260px,auto)_minmax(200px,auto)]"
		>
			<div
				ref="zoneIntro"
				class="p-edge bg-grid-black border-gray-dark/50 relative flex min-h-70 flex-col justify-end overflow-hidden border-r border-b bg-black sm:col-span-2 sm:min-h-80 lg:col-span-3 lg:row-span-2 lg:min-h-0"
			>
				<span class="bg-lime absolute top-3 left-3 z-20 h-2 w-2" aria-hidden="true" />

				<div class="text-lime relative z-10 mb-auto flex self-end lg:self-start">
					<span
						v-text-reveal="{ singlePhrase: true }"
						class="font-vg5000 text-fit text-[10px] tracking-[0.15em] uppercase sm:text-xs"
					>
						(<span class="text-white">{{ t("home.resume.tag") }}</span
						>)
					</span>
				</div>

				<UiGridBeams theme="black" />

				<div
					class="@container-size absolute inset-x-4 inset-y-10 z-10 flex items-center justify-center"
				>
					<h2
						v-text-reveal="{ singlePhrase: true }"
						class="font-lineal-bold flex w-fit max-w-full flex-col items-center gap-[0.3em] text-[min(165cqw/var(--title-chars),17cqw,30cqh)] tracking-tighter text-white"
						:style="{ '--title-chars': t('home.resume.previously').length }"
					>
						<span class="text-fit block">{{ t("home.resume.previously") }}</span>

						<span class="flex items-center gap-[0.3em]">
							<span class="text-fit block">{{ t("home.resume.on") }}</span>
							<span
								class="font-vg5000 text-fit text-gray-light block text-center text-[9px] font-normal tracking-[0.15em] text-balance sm:text-[10px]"
							>
								{{ t("home.resume.episode") }}
							</span>
							<span class="text-fit block">Rémy</span>
						</span>

						<span class="flex items-center gap-[0.3em]">
							<span class="text-fit block">Canal</span>
							<span
								class="font-vg5000 text-fit text-gray-light block text-center text-[9px] font-normal tracking-[0.15em] text-balance sm:text-[10px]"
							>
								{{ t("home.resume.whatLine1") }} <br />{{ t("home.resume.whatLine2") }}
							</span>
						</span>
					</h2>
				</div>
			</div>

			<div
				v-text-reveal="cardReveal"
				ref="zoneChapter01"
				:data-active="activeCards.has('chapter01')"
				class="p-edge border-gray-dark/50 group bg-gray-light relative flex min-h-55 cursor-auto flex-col justify-between overflow-hidden border-r border-b md:bg-white lg:col-span-2 lg:cursor-auto"
				@click="toggleCard('chapter01')"
			>
				<span
					class="bg-lime border-lime-dark/35 absolute top-3 left-3 z-20 h-2 w-2 border"
					aria-hidden="true"
				/>

				<div
					class="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100 group-data-[active=true]:opacity-100"
				>
					<NuxtImg
						src="/resume/beginning.png"
						alt=""
						aria-hidden="true"
						loading="lazy"
						decoding="async"
						sizes="400px"
						class="absolute inset-0 h-full w-full scale-100 object-cover object-center grayscale transition-transform duration-700 select-none group-hover:scale-110 group-data-[active=true]:scale-110"
					/>
					<div class="bg-lime/80 absolute inset-0 mix-blend-color" />
					<div class="absolute inset-0 bg-radial from-white/20 to-white/80" />
				</div>

				<div
					class="relative z-10 flex flex-col items-end gap-1 lg:flex-row lg:items-start lg:justify-between lg:gap-4"
				>
					<span
						class="font-vg5000 text-shadow-lime from-lime to-lime box-fit order-1 bg-linear-to-r [box-decoration-break:clone] bg-size-[0%_100%] bg-bottom-right bg-no-repeat text-4xl text-black tabular-nums transition-[background-size] duration-500 ease-out [--fit-x:0.25rem] [--fit-y:0.2rem] [-webkit-box-decoration-break:clone] text-shadow-sm group-hover:bg-size-[100%_100%] group-data-[active=true]:bg-size-[100%_100%] lg:order-2 lg:text-5xl"
						>01</span
					>
					<span
						class="font-vg5000 from-lime to-lime box-fit order-2 bg-linear-to-r [box-decoration-break:clone] bg-size-[0%_100%] bg-bottom-left bg-no-repeat text-[11px] tracking-[0.2em] text-black/60 uppercase transition-[background-size] delay-100 duration-500 ease-out [--fit-x:0.25rem] [--fit-y:0.2rem] [-webkit-box-decoration-break:clone] group-hover:bg-size-[100%_100%] group-data-[active=true]:bg-size-[100%_100%] lg:order-1"
						>2021</span
					>
				</div>
				<div class="relative z-10 space-y-4">
					<h3 class="font-lineal-bold text-fit text-2xl text-black uppercase lg:text-3xl">
						<span
							class="from-lime to-lime box-fit bg-linear-to-r [box-decoration-break:clone] bg-size-[0%_100%] bg-bottom-left bg-no-repeat transition-[background-size] delay-200 duration-500 ease-out [--fit-x:0.25rem] [--fit-y:0.2rem] [-webkit-box-decoration-break:clone] group-hover:bg-size-[100%_100%] group-data-[active=true]:bg-size-[100%_100%]"
							>{{ t("home.resume.chapter01.title") }}</span
						>
					</h3>
					<p class="font-lineal-light text-fit text-sm text-black/60">
						<span
							class="from-lime to-lime box-fit bg-linear-to-r [box-decoration-break:clone] bg-size-[0%_100%] bg-bottom-left bg-no-repeat transition-[background-size] delay-300 duration-500 ease-out [--fit-x:0.25rem] [--fit-y:0.2rem] [-webkit-box-decoration-break:clone] group-hover:bg-size-[100%_100%] group-data-[active=true]:bg-size-[100%_100%]"
							>{{ t("home.resume.chapter01.text") }}</span
						>
					</p>
				</div>
			</div>

			<div
				ref="zoneEmpty1"
				class="border-gray-dark/50 bg-lime hidden items-center justify-center border-r border-b lg:flex"
			/>

			<div
				ref="zoneEmpty2"
				class="border-gray-dark/50 bg-gray-light hidden items-center justify-center border-r border-b lg:flex"
			/>

			<div
				v-text-reveal="cardReveal"
				ref="zoneChapter02"
				:data-active="activeCards.has('chapter02')"
				class="p-edge border-gray-dark/50 group md:bg-gray-light relative flex min-h-55 cursor-pointer flex-col justify-between overflow-hidden border-r border-b bg-white lg:col-span-2 lg:cursor-auto lg:bg-white"
				@click="toggleCard('chapter02')"
			>
				<span
					class="bg-lime border-lime-dark/35 absolute top-3 left-3 z-20 h-2 w-2 border"
					aria-hidden="true"
				/>

				<div
					class="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100 group-data-[active=true]:opacity-100"
				>
					<NuxtImg
						src="/resume/epitech.png"
						alt=""
						aria-hidden="true"
						loading="lazy"
						decoding="async"
						sizes="400px"
						class="absolute inset-0 h-full w-full scale-100 object-cover object-center grayscale transition-transform duration-700 select-none group-hover:scale-110 group-data-[active=true]:scale-110"
					/>
					<div class="bg-lime/80 absolute inset-0 mix-blend-color" />
					<div class="absolute inset-0 bg-radial from-white/20 to-white/80" />
				</div>

				<div
					class="relative z-10 flex flex-col items-end gap-1 lg:flex-row lg:items-start lg:justify-between lg:gap-4"
				>
					<span
						class="font-vg5000 text-shadow-lime from-lime to-lime box-fit order-1 bg-linear-to-r [box-decoration-break:clone] bg-size-[0%_100%] bg-bottom-right bg-no-repeat text-4xl text-black tabular-nums transition-[background-size] duration-500 ease-out [--fit-x:0.25rem] [--fit-y:0.2rem] [-webkit-box-decoration-break:clone] text-shadow-sm group-hover:bg-size-[100%_100%] group-data-[active=true]:bg-size-[100%_100%] lg:order-2 lg:text-5xl"
						>02</span
					>
					<span
						class="font-vg5000 from-lime to-lime box-fit order-2 bg-linear-to-r [box-decoration-break:clone] bg-size-[0%_100%] bg-bottom-left bg-no-repeat text-[11px] tracking-[0.2em] text-black/60 uppercase transition-[background-size] delay-100 duration-500 ease-out [--fit-x:0.25rem] [--fit-y:0.2rem] [-webkit-box-decoration-break:clone] group-hover:bg-size-[100%_100%] group-data-[active=true]:bg-size-[100%_100%] lg:order-1"
						>2022</span
					>
				</div>
				<div class="relative z-10 space-y-4">
					<h3 class="font-lineal-bold text-fit text-2xl text-black uppercase lg:text-3xl">
						<span
							class="from-lime to-lime box-fit bg-linear-to-r [box-decoration-break:clone] bg-size-[0%_100%] bg-bottom-left bg-no-repeat transition-[background-size] delay-200 duration-500 ease-out [--fit-x:0.25rem] [--fit-y:0.2rem] [-webkit-box-decoration-break:clone] group-hover:bg-size-[100%_100%] group-data-[active=true]:bg-size-[100%_100%]"
							>{{ t("home.resume.chapter02.title") }}</span
						>
					</h3>
					<p class="font-lineal-light text-fit text-sm text-black/60">
						<span
							class="from-lime to-lime box-fit bg-linear-to-r [box-decoration-break:clone] bg-size-[0%_100%] bg-bottom-left bg-no-repeat transition-[background-size] delay-300 duration-500 ease-out [--fit-x:0.25rem] [--fit-y:0.2rem] [-webkit-box-decoration-break:clone] group-hover:bg-size-[100%_100%] group-data-[active=true]:bg-size-[100%_100%]"
							>{{ t("home.resume.chapter02.text") }}</span
						>
					</p>
				</div>
			</div>

			<div
				v-text-reveal="cardRevealWhite"
				ref="zoneDublin"
				:data-active="activeCards.has('dublin')"
				class="p-edge border-gray-dark/50 bg-lime group relative flex min-h-55 cursor-pointer flex-col justify-between overflow-hidden border-r border-b lg:col-span-2 lg:cursor-auto"
				@click="toggleCard('dublin')"
			>
				<span class="absolute top-3 left-3 z-20 h-2 w-2 bg-black" aria-hidden="true" />

				<div
					class="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100 group-data-[active=true]:opacity-100"
				>
					<NuxtImg
						src="/resume/dublin.png"
						alt=""
						aria-hidden="true"
						loading="lazy"
						decoding="async"
						sizes="400px"
						class="absolute inset-0 h-full w-full scale-100 object-cover object-center grayscale transition-transform duration-700 select-none group-hover:scale-110 group-data-[active=true]:scale-110"
					/>
					<div class="absolute inset-0 bg-radial from-white/20 to-white/80" />
				</div>

				<div
					class="relative z-10 flex flex-col items-end gap-1 lg:flex-row lg:items-start lg:justify-between lg:gap-4"
				>
					<span
						class="font-vg5000 box-fit order-1 bg-linear-to-r from-white to-white [box-decoration-break:clone] bg-size-[0%_100%] bg-bottom-right bg-no-repeat text-4xl text-black tabular-nums transition-[background-size] duration-500 ease-out [--fit-x:0.25rem] [--fit-y:0.2rem] [-webkit-box-decoration-break:clone] text-shadow-sm text-shadow-white group-hover:bg-size-[100%_100%] group-data-[active=true]:bg-size-[100%_100%] lg:order-2 lg:text-5xl"
						>03</span
					>
					<span
						class="font-vg5000 box-fit order-2 bg-linear-to-r from-white to-white [box-decoration-break:clone] bg-size-[0%_100%] bg-bottom-left bg-no-repeat text-[11px] tracking-[0.2em] text-black/60 uppercase transition-[background-size] delay-100 duration-500 ease-out [--fit-x:0.25rem] [--fit-y:0.2rem] [-webkit-box-decoration-break:clone] group-hover:bg-size-[100%_100%] group-data-[active=true]:bg-size-[100%_100%] lg:order-1"
						>2025</span
					>
				</div>
				<div class="relative z-10 space-y-4">
					<h3 class="font-lineal-bold text-fit text-2xl text-black uppercase lg:text-3xl">
						<span
							class="box-fit bg-linear-to-r from-white to-white [box-decoration-break:clone] bg-size-[0%_100%] bg-bottom-left bg-no-repeat transition-[background-size] delay-200 duration-500 ease-out [--fit-x:0.25rem] [--fit-y:0.2rem] [-webkit-box-decoration-break:clone] group-hover:bg-size-[100%_100%] group-data-[active=true]:bg-size-[100%_100%]"
							>{{ t("home.resume.dublin.title") }}</span
						>
					</h3>
					<p class="font-lineal-light text-fit text-sm text-black/70">
						<span
							class="box-fit bg-linear-to-r from-white to-white [box-decoration-break:clone] bg-size-[0%_100%] bg-bottom-left bg-no-repeat transition-[background-size] delay-300 duration-500 ease-out [--fit-x:0.25rem] [--fit-y:0.2rem] [-webkit-box-decoration-break:clone] group-hover:bg-size-[100%_100%] group-data-[active=true]:bg-size-[100%_100%]"
							>{{ t("home.resume.dublin.text") }}</span
						>
					</p>
				</div>
			</div>

			<div
				v-text-reveal="cardReveal"
				ref="zoneFreelance"
				:data-active="activeCards.has('freelance')"
				class="p-edge border-gray-dark/50 group relative flex min-h-55 cursor-pointer flex-col justify-between overflow-hidden border-r border-b bg-white lg:col-span-2 lg:cursor-auto"
				@click="toggleCard('freelance')"
			>
				<span
					class="bg-lime border-lime-dark/35 absolute top-3 left-3 z-20 h-2 w-2 border"
					aria-hidden="true"
				/>

				<div
					class="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100 group-data-[active=true]:opacity-100"
				>
					<NuxtImg
						src="/resume/freelance.png"
						alt=""
						aria-hidden="true"
						loading="lazy"
						decoding="async"
						sizes="400px"
						class="absolute inset-0 h-full w-full scale-100 object-cover object-center grayscale transition-transform duration-700 select-none group-hover:scale-110 group-data-[active=true]:scale-110"
					/>
					<div class="bg-lime/80 absolute inset-0 mix-blend-color" />
					<div class="absolute inset-0 bg-radial from-white/20 to-white/80" />
				</div>

				<div
					class="relative z-10 flex flex-col items-end gap-1 lg:flex-row lg:items-start lg:justify-between lg:gap-4"
				>
					<span
						class="font-vg5000 from-lime to-lime text-shadow-lime box-fit order-1 bg-linear-to-r [box-decoration-break:clone] bg-size-[0%_100%] bg-bottom-right bg-no-repeat text-4xl text-black tabular-nums transition-[background-size] duration-500 ease-out [--fit-x:0.25rem] [--fit-y:0.2rem] [-webkit-box-decoration-break:clone] text-shadow-sm group-hover:bg-size-[100%_100%] group-data-[active=true]:bg-size-[100%_100%] lg:order-2 lg:text-5xl"
						>04</span
					>
					<span
						class="font-vg5000 from-lime to-lime box-fit order-2 bg-linear-to-r [box-decoration-break:clone] bg-size-[0%_100%] bg-bottom-left bg-no-repeat text-[11px] tracking-[0.2em] text-black/60 uppercase transition-[background-size] delay-100 duration-500 ease-out [--fit-x:0.25rem] [--fit-y:0.2rem] [-webkit-box-decoration-break:clone] group-hover:bg-size-[100%_100%] group-data-[active=true]:bg-size-[100%_100%] lg:order-1"
						>{{ t("home.resume.now") }}</span
					>
				</div>
				<div class="relative z-10 space-y-4">
					<h3 class="font-lineal-bold text-fit text-2xl text-black uppercase lg:text-3xl">
						<span
							class="from-lime to-lime box-fit bg-linear-to-r [box-decoration-break:clone] bg-size-[0%_100%] bg-bottom-left bg-no-repeat transition-[background-size] delay-200 duration-500 ease-out [--fit-x:0.25rem] [--fit-y:0.2rem] [-webkit-box-decoration-break:clone] group-hover:bg-size-[100%_100%] group-data-[active=true]:bg-size-[100%_100%]"
							>{{ t("home.resume.freelance.title") }}</span
						>
					</h3>
					<p class="font-lineal-light text-fit text-sm text-black/60">
						<span
							class="from-lime to-lime box-fit bg-linear-to-r [box-decoration-break:clone] bg-size-[0%_100%] bg-bottom-left bg-no-repeat transition-[background-size] delay-300 duration-500 ease-out [--fit-x:0.25rem] [--fit-y:0.2rem] [-webkit-box-decoration-break:clone] group-hover:bg-size-[100%_100%] group-data-[active=true]:bg-size-[100%_100%]"
							>{{ t("home.resume.freelance.text") }}</span
						>
					</p>
				</div>
			</div>

			<div
				ref="zoneEmpty5"
				class="border-gray-dark/50 bg-gray-light hidden items-center justify-center border-r border-b lg:col-span-2 lg:flex"
			/>

			<div
				ref="zoneEmpty3"
				class="border-gray-dark/50 hidden items-center justify-center border-r border-b lg:col-span-2 lg:flex"
			/>

			<div
				ref="zoneEmpty4"
				class="border-gray-dark/50 bg-lime hidden items-center justify-center border-r border-b lg:col-span-2 lg:flex"
			/>

			<div
				ref="zoneCta"
				class="p-edge bg-grid-black border-gray-dark/50 relative flex min-h-55 flex-col items-center justify-center overflow-hidden border-r border-b bg-black sm:col-span-2 lg:col-span-2 lg:items-end lg:justify-end"
			>
				<span class="bg-lime absolute top-3 left-3 z-20 h-2 w-2" aria-hidden="true" />

				<UiGridBeams theme="black" />

				<div class="pointer-events-none absolute inset-x-0 bottom-0 z-0">
					<UiInfiniteHorizontalLoop
						:text="t('home.resume.tag')"
						fit
						fit-padding="0.12em"
						:repeat-count="{ mobile: 6, desktop: 8 }"
						item-class="font-lineal-heavy uppercase text-black-light text-[18vw] pr-[3vw] sm:text-[14vw] lg:text-[12vw] 2xl:text-[8vw]"
					/>
				</div>

				<UiAnimatedButton
					pop
					pop-start="top 90%"
					:label="t('home.resume.button')"
					:to="localePath('/resume')"
					pill="white"
					bubble="lime"
					text="black"
					icon="black"
					size="normal"
					class="relative z-10"
				/>
			</div>
		</div>
	</section>
</template>

<script lang="ts" setup>
const { t } = useI18n()
const localePath = useLocalePath()

const LG_BREAKPOINT = 1024
const CARD_CHILD_STAGGER = 0.3

const cardReveal = { childStagger: CARD_CHILD_STAGGER }
const cardRevealWhite = { ...cardReveal, theme: "white" }

const ON_LIGHT = { textColorClass: "text-black" }
const ON_DARK = { textColorClass: "text-white" }

const catLines = (id: string) => [
	t(`home.resume.cat.${id}1`),
	t(`home.resume.cat.${id}2`),
]

const INTRO_LINES = catLines("intro")
const CHAPTER01_LINES = catLines("chapter01")
const CHAPTER02_LINES = catLines("chapter02")
const DUBLIN_LINES = catLines("dublin")
const FREELANCE_LINES = catLines("freelance")
const CTA_LINES = catLines("cta")

const zoneIntro = useTemplateRef<HTMLElement>("zoneIntro")
const zoneChapter01 = useTemplateRef<HTMLElement>("zoneChapter01")
const zoneChapter02 = useTemplateRef<HTMLElement>("zoneChapter02")
const zoneDublin = useTemplateRef<HTMLElement>("zoneDublin")
const zoneFreelance = useTemplateRef<HTMLElement>("zoneFreelance")
const zoneCta = useTemplateRef<HTMLElement>("zoneCta")

const zoneEmpty1 = useTemplateRef<HTMLElement>("zoneEmpty1")
const zoneEmpty2 = useTemplateRef<HTMLElement>("zoneEmpty2")
const zoneEmpty3 = useTemplateRef<HTMLElement>("zoneEmpty3")
const zoneEmpty4 = useTemplateRef<HTMLElement>("zoneEmpty4")
const zoneEmpty5 = useTemplateRef<HTMLElement>("zoneEmpty5")

const isTouchDevice = ref(false)
const activeCards = reactive(new Set<string>())

function toggleCard(key: string) {
	if (!isTouchDevice.value) return
	if (activeCards.has(key)) activeCards.delete(key)
	else activeCards.add(key)
}

onMounted(() => {
	isTouchDevice.value = window.matchMedia("(hover: none) and (pointer: coarse)").matches
})

useCatZone({
	desktop: {
		minWidth: LG_BREAKPOINT,
		initial: zoneEmpty1,
		zones: [
			{ zone: zoneIntro, ...ON_DARK, phrases: INTRO_LINES },
			{ zone: zoneChapter01, ...ON_LIGHT, phrases: CHAPTER01_LINES },
			{ zone: zoneEmpty1, ...ON_LIGHT },
			{ zone: zoneEmpty2, ...ON_LIGHT },
			{ zone: zoneChapter02, ...ON_LIGHT, phrases: CHAPTER02_LINES },
			{ zone: zoneDublin, ...ON_LIGHT, phrases: DUBLIN_LINES },
			{ zone: zoneFreelance, ...ON_LIGHT, phrases: FREELANCE_LINES },
			{ zone: zoneEmpty5, ...ON_LIGHT },
			{ zone: zoneEmpty3, ...ON_LIGHT },
			{ zone: zoneEmpty4, ...ON_LIGHT },
			{ zone: zoneCta, ...ON_DARK, phrases: CTA_LINES },
		],
	},
	mobile: {
		maxWidth: LG_BREAKPOINT - 1,
		initial: zoneIntro,
		zones: [
			{ zone: zoneIntro, ...ON_DARK, phrases: INTRO_LINES },
			{ zone: zoneChapter01, ...ON_LIGHT, phrases: CHAPTER01_LINES },
			{ zone: zoneChapter02, ...ON_LIGHT, phrases: CHAPTER02_LINES },
			{ zone: zoneDublin, ...ON_LIGHT, phrases: DUBLIN_LINES },
			{ zone: zoneFreelance, ...ON_LIGHT, phrases: FREELANCE_LINES },
			{ zone: zoneCta, ...ON_DARK, phrases: CTA_LINES },
		],
	},
})
</script>

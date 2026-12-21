<script setup lang="ts">
import { CHARACTER_SLOT_CLASSES } from "@/constants/character"
import { useContentCollection } from "@/composables/useContentCollection"

const { collection } = useContentCollection()
const { t, locale } = useI18n()
const localePath = useLocalePath()

const MASCOT = "/stickers/characterFull_lime.svg"

const { heroReady, cvReady } = useResumeCharacterState()

const isDesktopPointer = useDesktopPointer()

const mountCharacter = ref(false)

let cancelIdle: (() => void) | null = null

watch(
	heroReady,
	(ready) => {
		if (!ready || mountCharacter.value || cancelIdle) {
			return
		}

		const idleWindow = window as unknown as {
			requestIdleCallback?: (
				callback: () => void,
				options?: { timeout: number }
			) => number
			cancelIdleCallback?: (handle: number) => void
		}

		const mount = () => {
			cancelIdle = null
			mountCharacter.value = true
		}

		if (typeof idleWindow.requestIdleCallback === "function") {
			const handle = idleWindow.requestIdleCallback(mount, { timeout: 1500 })

			cancelIdle = () => idleWindow.cancelIdleCallback?.(handle)
		} else {
			const handle = window.setTimeout(mount, 1)

			cancelIdle = () => window.clearTimeout(handle)
		}
	},
	{ immediate: true }
)

onBeforeUnmount(() => {
	cancelIdle?.()
	cancelIdle = null
})

const today = useState("resume-today", () => currentMonth())

onMounted(() => {
	today.value = currentMonth()
})

const { data } = await useAsyncData(`resume-cv-${locale.value}`, () =>
	queryCollection(collection("resume")).first()
)

if (!data.value) {
	throw createError({
		statusCode: 404,
		statusMessage: "curriculum.yml not found",
		fatal: true,
	})
}

const resume = computed(() => {
	const cv = data.value

	return {
		name: cv?.name ?? "",
		headline: cv?.headline ?? "",
		linkedin: cv?.linkedin ?? "",
		email: cv?.email ?? "",
		education: cv?.education ?? [],
		experience: (cv?.experience ?? []).map((job) => ({
			...job,
			period: describePeriod(job.period, today.value, locale.value),
		})),
		toolbox: {
			featured: cv?.toolbox.featured ?? [],
			more: cv?.toolbox.more ?? [],
		},
		awards: cv?.awards ?? [],
		languages: cv?.languages ?? "",
	}
})
</script>

<template>
	<div
		data-character-section="cv"
		class="relative isolate z-10 grid min-h-screen w-full grid-cols-[minmax(0,1fr)] [--cv-frame:3rem] [--cv-gap:0.75rem] sm:[--cv-frame:3.5rem] sm:[--cv-gap:1.5rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]"
	>
		<div
			class="pointer-events-none absolute inset-y-0 left-0 hidden w-1/4 overflow-clip lg:flow-root"
		>
			<div
				data-character-slot="cv"
				class="mb-section pointer-events-auto sticky top-(--cv-pin-top,60svh) mx-auto -mt-(--cv-above,40svh) opacity-(--cv-character-opacity,0.5)"
				:class="CHARACTER_SLOT_CLASSES"
			>
				<img
					:src="MASCOT"
					alt=""
					width="160"
					height="340"
					loading="lazy"
					decoding="async"
					class="block size-full object-contain transition-opacity duration-300 motion-reduce:transition-none"
					:class="cvReady ? 'opacity-0' : 'opacity-100'"
				/>

				<ResumeCvCharacter v-if="mountCharacter && isDesktopPointer" />
			</div>
		</div>

		<header class="bg-gray-light section-p-xy lg:contents">
			<div class="lg:section-p-xy mb-10 lg:mb-0 lg:bg-white">
				<p v-text-reveal class="flex flex-col text-base sm:text-xl">
					<span>{{ resume.name }}</span>
					<span>{{ resume.headline }}</span>
				</p>

				<p class="mt-1 text-base sm:text-xl">
					<a
						v-roll-hover
						:href="resume.linkedin"
						target="_blank"
						rel="noopener"
						class="text-gray-dark/60 hover:text-gray-dark underline underline-offset-4 transition-colors motion-reduce:transition-none"
					>
						LinkedIn
					</a>
				</p>
			</div>

			<div class="lg:section-p-xy lg:bg-gray-light">
				<h2
					v-text-reveal
					class="font-lineal-black text-[clamp(2.5rem,11.5vw,6.5rem)] leading-none tracking-[-0.01em] uppercase lg:text-[clamp(3.5rem,7.4vw,9rem)]"
				>
					{{ t("resume.cv.title") }}
				</h2>
			</div>
		</header>

		<ResumeCvSection v-if="resume.education.length" :title="t('resume.cv.education')">
			<ul class="flex flex-col gap-8 sm:gap-12">
				<li v-for="item in resume.education" :key="item.logo">
					<ResumeCvEntry
						:logo="item.logo"
						:background="item.background"
						:description="item.description"
						:images="item.images"
						:documents="item.documents"
					>
						<template #title>
							<strong class="font-lineal-medium">{{ item.degree }}</strong>
							<template v-if="item.program">
								<span aria-hidden="true" class="font-vg5000">|</span>
								<span>{{ item.program }}</span>
							</template>
						</template>

						<template #meta>
							<span>{{ item.school }}</span>
							<span aria-hidden="true" class="font-vg5000 text-[0.7em]">•</span>
							<span>{{ item.country }}</span>
						</template>
					</ResumeCvEntry>
				</li>
			</ul>
		</ResumeCvSection>

		<ResumeCvSection v-if="resume.experience.length" :title="t('resume.cv.experience')">
			<ul class="flex flex-col gap-8 sm:gap-12">
				<li v-for="job in resume.experience" :key="job.logo">
					<ResumeCvEntry
						:logo="job.logo"
						:background="job.background"
						:description="job.description"
						:images="job.images"
						:documents="job.documents"
					>
						<template #title>
							<span>{{ job.role }}</span>
							<span class="font-vg5000 text-[0.8em]">@</span>
							<strong class="font-lineal-medium">{{ job.company }}</strong>
						</template>

						<template #meta>
							<span
								>{{ job.period.start }} -
								<em v-if="!job.period.end">{{ t("resume.cv.now") }}</em><template
									v-else
									>{{ job.period.end }}</template
								></span
							>
							<span aria-hidden="true" class="font-vg5000 text-[0.7em]">•</span>
							<span>{{ job.period.duration }}</span>
							<template v-if="job.location">
								<span aria-hidden="true" class="font-vg5000">|</span>
								<span>{{ job.location }}</span>
							</template>
						</template>
					</ResumeCvEntry>
				</li>
			</ul>
		</ResumeCvSection>

		<ResumeCvSection :title="t('resume.cv.toolbox')">
			<ResumeCvToolbox :featured="resume.toolbox.featured" :more="resume.toolbox.more" />
		</ResumeCvSection>

		<ResumeCvSection v-if="resume.awards.length" :title="t('resume.cv.awards')">
			<ul class="flex flex-col gap-8 sm:gap-12">
				<li v-for="award in resume.awards" :key="award.title + award.date">
					<ResumeCvEntry
						:description="award.description"
						:images="award.images"
						:documents="award.documents"
					>
						<template #title>
							<strong class="font-lineal-medium">{{ award.title }}</strong>
							<span class="font-vg5000 text-[0.8em]">@</span>
							<span>{{ award.issuer }}</span>
						</template>

						<template #meta>
							<span>{{ formatMonth(award.date, "long", locale) }}</span>
						</template>
					</ResumeCvEntry>
				</li>
			</ul>
		</ResumeCvSection>

		<ResumeCvSection v-if="resume.languages" :title="t('resume.cv.languages')">
			<p class="text-gray-dark/60 text-sm italic sm:text-xl">{{ resume.languages }}</p>
		</ResumeCvSection>

		<ResumeCvSection>
			<UiAnimatedButton
				pop
				pop-start="top 90%"
				:label="t('resume.cv.cta')"
				bubble="lime"
				pill="black"
				text="white"
				icon="black"
				:to="localePath('/contact')"
			/>
		</ResumeCvSection>
	</div>
</template>

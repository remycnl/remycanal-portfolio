<script setup lang="ts">
import type { BadgeProps } from "@/components/ui/Badge.vue"
import type { ResumeTool } from "@/utils/resume"

const { featured, more } = defineProps<{
	featured: ResumeTool[]
	more: ResumeTool[]
}>()

const { t } = useI18n()

const open = ref(false)
const listId = useId()

const tools = computed(() => [
	...featured.map((tool) => ({ ...tool, rank: null })),
	...more.map((tool, rank) => ({ ...tool, rank })),
])

const REVEAL =
	"transition duration-300 delay-(--d) starting:translate-y-2 starting:opacity-0"

const isDesktopPointer = useDesktopPointer()
const tappable = computed(() => !isDesktopPointer.value)

const HIDE_DELAY = 120

const label = ref("")
const hovering = ref(false)

let hideTimer: ReturnType<typeof setTimeout> | undefined

function show(name: string) {
	if (!isDesktopPointer.value) {
		return
	}

	clearTimeout(hideTimer)
	label.value = name
	hovering.value = true
}

function hide() {
	hideTimer = setTimeout(() => {
		hovering.value = false
	}, HIDE_DELAY)
}

onBeforeUnmount(() => clearTimeout(hideTimer))

const badge = computed<BadgeProps>(() => ({
	active: hovering.value,
	labels: { idle: label.value, press: label.value, drag: label.value },
}))

const selected = ref<string | null>(null)

function select(name: string) {
	selected.value = selected.value === name ? null : name
}

watch(open, (isOpen) => {
	if (!isOpen && more.some((tool) => tool.name === selected.value)) {
		selected.value = null
	}
})

const EDGE_MARGIN = 12

function placeLabel(element: unknown) {
	if (!(element instanceof HTMLElement)) {
		return
	}

	const { left, right } = element.getBoundingClientRect()
	const shift =
		Math.max(EDGE_MARGIN - left, 0) -
		Math.max(right - (window.innerWidth - EDGE_MARGIN), 0)

	element.style.marginLeft = `${shift}px`
}
</script>

<template>
	<div>
		<ul
			:id="listId"
			class="flex max-w-[calc(var(--cv-frame,3.5rem)*8+10.5rem)] flex-wrap gap-3 sm:gap-4 lg:gap-6"
		>
			<li
				v-for="tool in tools"
				:key="tool.name"
				class="relative"
				:class="tool.rank !== null && (open ? REVEAL : 'hidden')"
				:style="tool.rank !== null ? { '--d': `${tool.rank * 25}ms` } : undefined"
				@pointerenter="show(tool.name)"
				@pointerleave="hide"
			>
				<component
					:is="tappable ? 'button' : 'span'"
					:type="tappable ? 'button' : undefined"
					:aria-pressed="tappable ? selected === tool.name : undefined"
					class="block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4"
					:class="tappable && 'cursor-pointer'"
					@click="tappable && select(tool.name)"
				>
					<ResumeCvLogo :src="tool.logo" :alt="tool.name" :background="tool.background" />
				</component>

				<span
					v-if="selected === tool.name"
					:ref="placeLabel"
					aria-hidden="true"
					class="box-fit bg-lime font-vg5000 border-gray-dark/50 absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 rounded-xs border text-xs tracking-[0.14em] whitespace-nowrap text-black uppercase transition duration-200 [--fit-x:1.25em] starting:translate-y-1 starting:opacity-0"
				>
					{{ tool.name }}
				</span>
			</li>
		</ul>

		<button
			v-if="more.length"
			type="button"
			class="font-vg5000 text-gray-dark/60 hover:text-gray-dark mt-6 flex cursor-pointer items-center gap-2 text-xs transition-colors motion-reduce:transition-none sm:text-sm"
			:aria-expanded="open"
			:aria-controls="listId"
			@click="open = !open"
		>
			<span
				aria-hidden="true"
				class="inline-grid size-[1.5em] shrink-0 place-items-center text-lg"
			>
				<span
					class="text-fit-x block transition-transform duration-300 ease-out motion-reduce:transition-none"
					:class="open && 'rotate-45'"
					>+</span
				>
			</span>

			<span class="text-fit-x">{{
				open ? t("resume.toolbox.seeLess") : t("resume.toolbox.seeAll")
			}}</span>
		</button>

		<Teleport v-if="isDesktopPointer" to="body">
			<LazyUiBadge v-bind="badge" />
		</Teleport>
	</div>
</template>

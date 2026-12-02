<script setup lang="ts">
import type { BadgeData } from "@/types/badge"
import { defaultBadgeData } from "@/types/badge"

export interface EventLanyardProps {
	data?: BadgeData
}

const props = defineProps<EventLanyardProps>()
const badgeData = computed(() => props.data ?? defaultBadgeData)

const container = useTemplateRef<HTMLElement>("container")
const canvas = useTemplateRef<HTMLCanvasElement>("canvas")

useLanyardBadge({ container, canvas, data: badgeData })
</script>

<template>
	<div ref="container" class="pointer-events-none relative h-svh w-full">
		<canvas ref="canvas" class="absolute top-0 left-0 h-full w-full select-none" />
	</div>
</template>

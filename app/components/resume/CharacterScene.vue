<script setup lang="ts">
import { CHARACTER_MAX_PIXEL_RATIO } from "@/constants/character"
import { CHARACTER_MODEL_URL } from "@/constants/logo"

withDefaults(
	defineProps<{
		/** Met la boucle de rendu en pause (personnage masqué ou hors de sa plage visible). */
		paused?: boolean
		/** Couleur du corps : toute couleur CSS, y compris une variable (`var(--color-lime)`). */
		bodyColor?: string
		/** Couleur du visage : mêmes formats que `bodyColor`. */
		faceColor?: string
	}>(),
	{
		paused: false,
		bodyColor: "var(--color-lime)",
		faceColor: "var(--color-black-light)",
	}
)

const emit = defineEmits<{
	ready: []
}>()

const CHARACTER_FIT_RATIO = 2.6 / (2 * 6 * Math.tan((35 / 2) * (Math.PI / 180)))

const CANVAS_ASPECT = 1 / 1.7
const SLOT_ASPECT = 340 / 160

const sceneHeight = 100 / CHARACTER_FIT_RATIO
const sceneWidth = sceneHeight * SLOT_ASPECT * CANVAS_ASPECT

const triggerEl = import.meta.client ? document.documentElement : null
</script>

<template>
	<AppLogoScene
		class="character-scene"
		:style="{ width: `${sceneWidth.toFixed(3)}%`, height: `${sceneHeight.toFixed(3)}%` }"
		:model-url="CHARACTER_MODEL_URL"
		:body-color="bodyColor"
		:face-color="faceColor"
		:trigger-el="triggerEl"
		:paused="paused"
		:max-pixel-ratio="CHARACTER_MAX_PIXEL_RATIO"
		disable-hover
		skip-intro
		@ready="emit('ready')"
	/>
</template>

<style scoped>
.character-scene {
	--logo-scene-width: 100%;
	--logo-scene-aspect: 1 / 1.7;

	position: absolute;
	top: 50%;
	left: 50%;

	translate: -50% -50%;
}

.character-scene :deep(.logo-scene) {
	pointer-events: none;
}
</style>

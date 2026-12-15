<script setup lang="ts">
import { LEGAL } from "@/constants/legal"
import { CREDITS } from "@/constants/credits"

const { t } = useI18n()

definePageMeta({
	transitionBase: "var(--color-white)",
	transitionAccent: "var(--color-violet)",
	transitionDirection: { desktop: "corners", mobile: "top" },
	loaderTheme: "dark",
})
</script>

<template>
	<LegalPage
		:title="t('legal.credits.title')"
		:description="t('legal.credits.description')"
		noindex
		:updated-iso="LEGAL.updatedIso"
	>
		<h2>{{ t("legal.credits.creationTitle") }}</h2>
		<i18n-t scope="global" keypath="legal.credits.creation" tag="p">
			<template #name>
				<strong>{{ LEGAL.name }}</strong>
			</template>
		</i18n-t>
		<p>
			{{ t("legal.credits.rights", { year: CREDITS.year, name: LEGAL.name }) }}
		</p>

		<template v-if="CREDITS.typefaces.length">
			<h2>{{ t("legal.credits.typefaces") }}</h2>
			<LegalCreditList :items="CREDITS.typefaces" />
		</template>

		<template v-if="CREDITS.tools.length">
			<h2>{{ t("legal.credits.tools") }}</h2>
			<LegalCreditList :items="CREDITS.tools" />
		</template>

		<template v-if="CREDITS.stack.length">
			<h2>{{ t("legal.credits.builtWith") }}</h2>
			<p>{{ t("legal.credits.builtWithText") }}</p>
			<LegalCreditList :items="CREDITS.stack" />
		</template>

		<template v-if="CREDITS.inspirations.length">
			<h2>{{ t("legal.credits.inspirations") }}</h2>
			<p>{{ t("legal.credits.inspirationsText") }}</p>
			<LegalCreditList :items="CREDITS.inspirations" />
		</template>

		<h2>{{ t("legal.credits.corrections") }}</h2>
		<i18n-t scope="global" keypath="legal.credits.correctionsText" tag="p">
			<template #email>
				<a :href="`mailto:${LEGAL.email}`">{{ LEGAL.email }}</a>
			</template>
		</i18n-t>
	</LegalPage>
</template>

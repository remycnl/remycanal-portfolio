---
title: Pourquoi j'aime Nuxt
description: Pourquoi Nuxt est devenu mon choix par défaut pour créer des sites rapides et expressifs, avec un regard honnête sur ses limites et les moments où il peut devenir contraignant.
author: Rémy Canal
date: 2026-01-12
image: /blog/why-i-love-nuxt/cover.jpeg
width: 2752
height: 1536
tags:
  - Nuxt
  - Vue
  - Notes
---

Le plus beau compliment que je puisse faire à un framework, c'est que je pense rarement à lui. Nuxt est celui auquel je pense le moins. Il prend des centaines de petites décisions à ma place, ce qui me permet de consacrer mon attention à la typographie, aux interactions et au rythme d'une page. J'utilise aussi Next.js sur d'autres projets, donc ce n'est pas une question de préférence aveugle. J'aime simplement la façon dont tout s'assemble.

## Les pages sont des fichiers

Vous créez un fichier, vous obtenez une route.

```text
app/pages/index.vue         →  /
app/pages/work.vue          →  /work
app/pages/blog/[slug].vue   →  /blog/any-article
```

Pas de routeur à maintenir ni de routes à enregistrer manuellement. Les layouts fonctionnent de la même manière : placez-en un dans `app/layouts/` et vos pages peuvent l'utiliser. Lorsque je reviens sur un projet après quelques mois, je sais déjà où chercher avant même d'avoir ouvert un fichier.

## Les imports automatiques

C'est le genre de fonctionnalité qui vous donne de mauvaises habitudes. Ajoutez un composant dans `app/components/` et utilisez-le directement. Écrivez une fonction dans `app/composables/` et appelez-la. `ref`, `computed` et `watch` sont simplement disponibles.

Plus besoin d'accumuler des imports en haut de chaque fichier, ni de multiplier les `../../../`. Ça peut sembler anecdotique, jusqu'au jour où vous retournez sur un projet qui ne propose pas cette fonctionnalité.

## Le front et le back au même endroit

Besoin d'un endpoint ? Ajoutez un fichier.

```ts
// server/api/projects.ts
export default defineEventHandler(() => {
	return [{ id: 1, title: "Portfolio" }]
})
```

Puis utilisez-le dans une page.

```vue
<script setup lang="ts">
const { data: projects } = await useFetch("/api/projects")
</script>

<template>
	<ul>
		<li v-for="project in projects" :key="project.id">{{ project.title }}</li>
	</ul>
</template>
```

Ce que j'aime particulièrement ici, c'est que `projects` est déjà typé. Nuxt connaît la réponse renvoyée par le serveur. Si je renomme un champ, mon éditeur me le signale avant même que le navigateur ne s'en aperçoive. Et lors du premier chargement, `useFetch` s'exécute côté serveur puis transmet le résultat au navigateur, qui n'a donc pas besoin de refaire la requête.

## Un rendu adapté à chaque route

Pas besoin de choisir entre un site statique et une application serveur dès le premier jour.

```ts
// nuxt.config.ts
export default defineNuxtConfig({
	routeRules: {
		"/": { prerender: true },
		"/blog/**": { prerender: true },
		"/api/**": { swr: 600 },
	},
})
```

Les pages qui changent rarement sont générées une seule fois. Les réponses qui peuvent avoir quelques minutes de retard sont mises en cache et actualisées en arrière-plan. Et vous pouvez toujours changer d'avis plus tard, une ligne à la fois.

## Des modules qui s'intègrent naturellement

Exécutez `npx nuxt module add image` et `<NuxtImg>` est prêt à être utilisé. Beaucoup de fonctionnalités de Nuxt fonctionnent comme ça.

Le module qui me manquerait le plus est Nuxt Content. Mes articles sont des fichiers Markdown qui vivent à côté du code, validés à l'aide d'un schéma, et MDC leur permet d'utiliser des composants Vue. J'écris `::media-grid{cols="3"}` au milieu d'un article et j'obtiens une véritable grille.

## Les petits conforts du quotidien

Aucune de ces fonctionnalités ne suffirait à elle seule à me faire choisir un framework. Mais ensemble, elles rendent le quotidien bien plus agréable.

- En enregistrant un fichier, la page se met à jour, généralement sans perdre son état.
- TypeScript fonctionne directement, sans configuration supplémentaire.
- `useSeoMeta` permet de gérer les titres et les aperçus sur les réseaux sociaux en quelques lignes typées.
- `<NuxtLink>` précharge la page suivante lorsque le lien entre dans le champ de vision, ce qui rend la navigation presque instantanée.
- Nuxt DevTools affiche les routes, les composants et l'origine de chaque import automatique.

## Là où Nuxt peut devenir contraignant

Les imports automatiques ont aussi leur revers. Lors d'une revue de code, sans éditeur dans lequel cliquer pour accéder à la définition, on peut se demander d'où vient une fonction.

Le rendu côté serveur implique que `window` et `document` n'existent pas lors du premier passage. Quand on travaille sur des animations, on s'en rend compte presque tous les jours. `onMounted` et `<ClientOnly>` deviennent alors de bons compagnons.

Il y a aussi les problèmes d'hydratation, lorsque le serveur et le navigateur ne sont pas d'accord sur ce qu'il faut afficher. Les dates, les valeurs aléatoires et tout ce qui dépend de la taille de l'écran sont souvent les principaux coupables.

Enfin, pour un site essentiellement composé de texte et proposant très peu d'interactions, un framework comme Astro permettrait d'envoyer beaucoup moins de JavaScript.

## Pourquoi j'y reviens toujours

Je peux passer d'un dossier vide à une véritable page très rapidement, tout en conservant un projet qui reste compréhensible lorsque j'y reviens quelques mois plus tard.

Nuxt prend en charge les aspects techniques parfois répétitifs, mais essentiels, sans jamais imposer une vision de ce à quoi mon site devrait ressembler.

Cette partie reste la mienne.

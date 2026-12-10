---
title: Why I love Nuxt
description: Why Nuxt became my default for fast, expressive websites, and an honest look at where it gets in the way.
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

The best compliment I can give a framework is that I rarely think about it. Nuxt is the one I think about least. It makes a hundred small decisions for me, so I can spend my attention on typography, interaction and the rhythm of a page. I also build with Next.js on other projects, so this isn't tribal loyalty. I just like how the pieces fit together.

## Pages are files

You create a file, you get a route.

```text
app/pages/index.vue         →  /
app/pages/work.vue          →  /work
app/pages/blog/[slug].vue   →  /blog/any-article
```

There's no router to maintain and nothing to register. Layouts work the same way: put one in `app/layouts/` and your pages can use it. When I come back to a project after a few months, I know where to look before I've opened a single file.

## Auto-imports

This is the one that spoils you. Add a component to `app/components/` and use it. Write a function in `app/composables/` and call it. `ref`, `computed` and `watch` are simply there.

No more pile of imports at the top of every file, no more `../../../`. It sounds like a detail until you go back to a project without it.

## Front and back in one place

Need an endpoint? Add a file.

```ts
// server/api/projects.ts
export default defineEventHandler(() => {
	return [{ id: 1, title: "Portfolio" }]
})
```

Then use it in a page.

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

What I love here is that `projects` is already typed. Nuxt knows what the server returns, so if I rename a field, my editor tells me before the browser does. And on the first load, `useFetch` runs on the server and hands the result to the browser, which doesn't have to ask again.

## Rendering, route by route

You don't have to choose between a static site and a server app on day one.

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

Pages that rarely change are built once. Responses that can be a few minutes old are cached and refreshed in the background. And you can change your mind later, one line at a time.

## Modules that just plug in

Run `npx nuxt module add image` and `<NuxtImg>` is ready to use. A lot of Nuxt feels like that.

The module I'd miss most is Nuxt Content. My articles are Markdown files that live next to the code, checked against a schema, and MDC lets them call Vue components. I write `::media-grid{cols="3"}` in the middle of an article and get a real grid.

## The small comforts

None of these would sell a framework on its own. Together, they make the day nicer.

- Save a file and the page updates, usually without losing its state.
- TypeScript works out of the box.
- `useSeoMeta` handles titles and social cards in a few typed lines.
- `<NuxtLink>` preloads the next page when the link comes into view, so navigation feels instant.
- Nuxt DevTools shows your routes, your components and where each auto-import comes from.

## Where it gets in the way

Auto-imports have a flip side. In a code review, with no editor to click through, you can wonder where a function came from.

Server rendering means `window` and `document` don't exist on the first pass. When you do animation work, you're reminded daily, and `onMounted` and `<ClientOnly>` become good friends.

Then there are hydration mismatches, when the server and the browser disagree about what to draw. Dates, random values and anything tied to screen size are the usual suspects.

And for a site that's mostly text, with hardly any interaction, something like Astro would send less JavaScript.

## Why I keep coming back

I can get from an empty folder to a real page very quickly, and the project still makes sense when I return to it. Nuxt takes care of the boring, important parts and has no opinion on what my site should look like. That part stays mine.

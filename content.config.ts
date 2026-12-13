import { defineCollection, defineContentConfig } from "@nuxt/content"
import { defineSitemapSchema } from "@nuxtjs/sitemap/content"
// Zod 4, comme `defineSitemapSchema` : ne pas reprendre le `z` de `@nuxt/content`.
import { z } from "zod"

/* -------------------------------------------------------------------------- */
/* Shared schemas                                                              */
/* -------------------------------------------------------------------------- */

const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/)

const hexColorSchema = z
	.string()
	.regex(/^#(?:[0-9a-fA-F]{3}){1,2}$/, "Expected a hexadecimal color")

const periodSchema = z.object({
	start: monthSchema,
	/** Absent ou null = en cours : affiché « Now », durée calculée jusqu'au mois courant. */
	end: monthSchema.nullable().default(null),
})

/** Fields shared by the pages that open in the overlay. */
const tagsSchema = z.array(z.string().min(1)).default([])

const coverSchema = {
	image: z.string().min(1),
	/** Cover video (muted loop): `image` then serves as its poster. */
	video: z.string().optional(),
}

/** Fichier de /public, écrit depuis la racine : `/resume/toolbox/figma.svg`. */
const assetSchema = z
	.string()
	.startsWith("/", "Expected a path from /public, e.g. /resume/toolbox/figma.svg")

/** Cadre d'un logo : le fichier, et une couleur de fond facultative dont la bordure se déduit. */
const logoSchema = {
	logo: assetSchema,
	background: hexColorSchema.optional(),
}

/**
 * Contenu du panneau déroulé par le « + ». Le bouton n'apparaît que si au moins l'un des trois
 * est renseigné.
 */
const detailsSchema = {
	description: z.string().min(1).optional(),
	images: z
		.array(
			z.object({
				src: assetSchema,
				alt: z.string().min(1),
			})
		)
		.default([]),
	documents: z
		.array(
			z.object({
				label: z.string().min(1),
				/** Fichier de /public (PDF, doc…) ou URL complète. */
				href: z.union([assetSchema, z.string().url()]),
			})
		)
		.default([]),
}

const toolSchema = z.object({
	name: z.string().min(1),
	...logoSchema,
})

/* -------------------------------------------------------------------------- */
/* Sitemap helpers                                                             */
/* -------------------------------------------------------------------------- */

/**
 * Minimal shape used by the onUrl callbacks.
 * The callback mutates the resolved sitemap URL.
 */
type SitemapUrl = {
	loc: string
	images?: { loc: string }[]
}

/* -------------------------------------------------------------------------- */
/* Blog                                                                        */
/* -------------------------------------------------------------------------- */

const blogSchema = z.object({
	author: z.string().min(1),
	date: z.date().optional(),
	comingSoon: z.boolean().default(false),
	description: z.string().min(1),
	width: z.number().int().positive(),
	height: z.number().int().positive(),
	tags: tagsSchema,
	...coverSchema,
	sitemap: defineSitemapSchema(),
})

/* -------------------------------------------------------------------------- */
/* Playground                                                                  */
/* -------------------------------------------------------------------------- */

const playgroundSchema = z.object({
	date: z.date(),
	description: z.string().min(1),
	tags: tagsSchema,
	width: z.number().int().positive().optional(),
	height: z.number().int().positive().optional(),
	...coverSchema,
	sitemap: defineSitemapSchema(),
})

/* -------------------------------------------------------------------------- */
/* Work                                                                        */
/* -------------------------------------------------------------------------- */

const workFields = {
	date: monthSchema,
	description: z.string().min(1),
	width: z.number().int().positive().default(1600),
	height: z.number().int().positive().default(1000),
	tone: hexColorSchema,
	featured: z.boolean().default(false),
	tags: tagsSchema,
	...coverSchema,
	image: coverSchema.image.optional(),
	client: z.string().optional(),
	role: z.string().optional(),
	/** Lien vers le projet en ligne. */
	url: z.string().url().optional(),
}

// Les vidéos sont retirées des images du sitemap.
// `name` doit être identique à la clé de la collection.
const workSchemaEn = z.object({
	...workFields,
	sitemap: defineSitemapSchema({
		name: "work_en",
		onUrl(url: SitemapUrl) {
			url.images = url.images?.filter(
				({ loc }) => !/\.(?:mp4|m4v|mov|webm)(?:$|[?#])/i.test(loc)
			)
		},
	}),
})

const workSchemaFr = z.object({
	...workFields,
	sitemap: defineSitemapSchema({
		name: "work_fr",
		onUrl(url: SitemapUrl) {
			url.images = url.images?.filter(
				({ loc }) => !/\.(?:mp4|m4v|mov|webm)(?:$|[?#])/i.test(loc)
			)
		},
	}),
})

/* -------------------------------------------------------------------------- */
/* Resume                                                                      */
/* -------------------------------------------------------------------------- */

const resumeSchema = z.object({
	name: z.string().min(1),
	headline: z.string().min(1),
	linkedin: z.string().url(),
	/** Cible du bouton « Contact me » (mailto:). */
	email: z.string().email(),

	education: z
		.array(
			z.object({
				...logoSchema,
				/** Intitulé, affiché en gras. */
				degree: z.string().min(1),
				/** Suite de l'intitulé, séparée par « | ». */
				program: z.string().optional(),
				school: z.string().min(1),
				country: z.string().min(1),
				...detailsSchema,
			})
		)
		.default([]),

	experience: z
		.array(
			z.object({
				...logoSchema,
				role: z.string().min(1),
				/** Séparé du rôle par « @ ». */
				company: z.string().min(1),
				period: periodSchema,
				/** Séparé de la durée par « | ». */
				location: z.string().optional(),
				...detailsSchema,
			})
		)
		.default([]),

	toolbox: z.object({
		/** Toujours visibles. */
		featured: z.array(toolSchema).default([]),
		/** Révélés par « Voir toutes mes compétences… ». */
		more: z.array(toolSchema).default([]),
	}),

	awards: z
		.array(
			z.object({
				title: z.string().min(1),
				/** Séparé du titre par « @ ». */
				issuer: z.string().min(1),
				date: monthSchema,
				...detailsSchema,
			})
		)
		.default([]),

	languages: z.string().min(1),
})

/* -------------------------------------------------------------------------- */
/* Content collections                                                        */
/* -------------------------------------------------------------------------- */

export default defineContentConfig({
	collections: {
		/* English */

		blog_en: defineCollection({
			type: "page",
			source: {
				include: "en/blog/*.md",
				prefix: "/blog",
			},
			schema: blogSchema,
			indexes: [{ columns: ["date"] }, { columns: ["comingSoon", "date"] }],
		}),

		playground_en: defineCollection({
			type: "page",
			source: {
				include: "en/playground/*.md",
				prefix: "/playground",
			},
			schema: playgroundSchema,
			indexes: [{ columns: ["date"] }],
		}),

		work_en: defineCollection({
			type: "page",
			source: {
				include: "en/work/*.md",
				prefix: "/work",
			},
			schema: workSchemaEn,
			indexes: [{ columns: ["date"] }, { columns: ["featured"] }],
		}),

		resume_en: defineCollection({
			type: "data",
			source: "en/curriculum.yml",
			schema: resumeSchema,
		}),

		/* French */

		blog_fr: defineCollection({
			type: "page",
			source: {
				include: "fr/blog/*.md",
				prefix: "/fr/blog",
			},
			schema: blogSchema,
			indexes: [{ columns: ["date"] }, { columns: ["comingSoon", "date"] }],
		}),

		playground_fr: defineCollection({
			type: "page",
			source: {
				include: "fr/playground/*.md",
				prefix: "/fr/playground",
			},
			schema: playgroundSchema,
			indexes: [{ columns: ["date"] }],
		}),

		work_fr: defineCollection({
			type: "page",
			source: {
				include: "fr/work/*.md",
				prefix: "/fr/work",
			},
			schema: workSchemaFr,
			indexes: [{ columns: ["date"] }, { columns: ["featured"] }],
		}),

		resume_fr: defineCollection({
			type: "data",
			source: "fr/curriculum.yml",
			schema: resumeSchema,
		}),
	},
})

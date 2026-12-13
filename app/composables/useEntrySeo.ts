/** Forme minimale commune aux entrées blog, playground et work. */
interface SeoEntry {
	title: string
	description?: string
	/** Chemin de l'image dans le frontmatter du .md. */
	image?: string
	width?: number
	height?: number
	/** Présent uniquement sur le blog. */
	author?: string
	date?: string | Date
	tags?: readonly string[]
}

export function useEntrySeo(entry: SeoEntry) {
	const { t, locale } = useI18n()
	const site = useSiteConfig()

	const description = entry.description ?? t("seo.entryFallback", { title: entry.title })

	usePageSeo({
		title: entry.title,
		description,
		image: entry.image,
		imageWidth: entry.width,
		imageHeight: entry.height,
		keywords: [entry.title, ...(entry.tags ?? [])].join(", "),
		type: "article",
	})

	const shared = {
		name: entry.title,
		description,
		inLanguage: locale.value,
		...(entry.image ? { image: new URL(entry.image, `${site.url}/`).href } : {}),
		...(entry.tags?.length ? { keywords: [...entry.tags] } : {}),
		creator: { "@id": `${site.url}/#identity` },
		mainEntityOfPage: { "@id": "#webpage" },
	}

	const date = entry.date ? new Date(entry.date) : undefined
	const isoDate = date && !Number.isNaN(date.getTime()) ? date.toISOString() : undefined

	if (entry.author) {
		useSchemaOrg([
			defineArticle({
				"@type": "BlogPosting",
				...shared,
				headline: entry.title,
				author: { "@id": `${site.url}/#identity`, name: entry.author },
				...(isoDate ? { datePublished: isoDate } : {}),
			}),
		])
	} else {
		useSchemaOrg([
			{
				"@type": "CreativeWork",
				...shared,
				...(isoDate ? { dateCreated: isoDate } : {}),
			},
		])
	}
}

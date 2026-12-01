interface EntrySeo {
	title: string
	description?: string
	image?: string
	width?: number
	height?: number
	author?: string
	date?: Date | string
	tags?: string[]
}

/** SEO and social sharing tags of a content page. */
export function useEntrySeo({
	title,
	description,
	image,
	width,
	height,
	author,
	date,
	tags = [],
}: EntrySeo) {
	const pageDescription =
		description ?? `${title} — a project by Rémy Canal, creative developer and designer.`

	usePageSeo({
		title,
		description: pageDescription,
		image,
		imageWidth: width,
		imageHeight: height,
		type: "article",
		keywords: [title, ...tags],
	})

	const site = useSiteConfig()
	const route = useRoute()
	const canonicalUrl = computed(() => new URL(route.path, `${site.url}/`).href)
	const sharedFields = {
		"@id": computed(() => `${canonicalUrl.value}#content`),
		name: title,
		description: pageDescription,
		...(image ? { image } : {}),
		...(tags.length ? { keywords: tags } : {}),
		creator: { "@id": `${site.url}/#identity` },
		mainEntityOfPage: { "@id": computed(() => `${canonicalUrl.value}#webpage`) },
	}

	if (author && date) {
		useSchemaOrg([
			{
				"@type": "BlogPosting",
				...sharedFields,
				headline: title,
				author: { "@id": `${site.url}/#identity`, name: author },
				datePublished:
					date instanceof Date ? date.toISOString() : new Date(date).toISOString(),
			},
		])
	} else {
		useSchemaOrg([
			{
				"@type": "CreativeWork",
				...sharedFields,
				...(date ? { dateCreated: date } : {}),
			},
		])
	}
}

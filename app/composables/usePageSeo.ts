interface PageSeoOptions {
	title: string
	description: string
	image?: string
	imageWidth?: number
	imageHeight?: number
	type?: "article" | "website"
	keywords?: string[]
	robots?: string
	canonical?: string
	pageSchema?: boolean
}

export function usePageSeo({
	title,
	description,
	image,
	imageWidth,
	imageHeight,
	type = "website",
	keywords,
	robots,
	canonical,
	pageSchema = true,
}: PageSeoOptions) {
	const route = useRoute()
	const site = useSiteConfig()
	const canonicalUrl = computed(
		() => canonical ?? new URL(route.path, `${site.url}/`).href
	)
	const imageUrl = computed(
		() => new URL(image ?? "/seo/metaImg.png", `${site.url}/`).href
	)

	if (pageSchema) {
		useSchemaOrg([
			{
				"@type": "WebPage",
				"@id": computed(() => `${canonicalUrl.value}#webpage`),
				url: canonicalUrl,
				name: title,
				description,
				inLanguage: "en",
			},
		])
	}

	useHead({
		link: [{ rel: "canonical", href: canonicalUrl }],
	})

	useSeoMeta({
		title,
		description,
		...(keywords?.length ? { keywords: keywords.join(", ") } : {}),
		...(robots ? { robots } : {}),
		ogTitle: title,
		ogDescription: description,
		ogUrl: canonicalUrl,
		ogType: type,
		ogImage: imageUrl,
		ogImageAlt: title,
		ogImageWidth: imageWidth ?? 1200,
		ogImageHeight: imageHeight ?? 630,
	})
}

interface PageSeoOptions {
	title: string
	description: string
	image?: string
	imageWidth?: number
	imageHeight?: number
	keywords?: string
	type?: "article" | "website"
	robots?: string
}

const DEFAULT_OG_IMAGE = "/seo/metaImg.png"
const DEFAULT_OG_SIZE = { width: 1200, height: 630 }

export function usePageSeo({
	title,
	description,
	image,
	imageWidth,
	imageHeight,
	keywords,
	type = "website",
	robots,
}: PageSeoOptions) {
	const site = useSiteConfig()

	const imageUrl = new URL(image ?? DEFAULT_OG_IMAGE, `${site.url}/`).href

	const width = image ? imageWidth : DEFAULT_OG_SIZE.width
	const height = image ? imageHeight : DEFAULT_OG_SIZE.height

	useSeoMeta({
		title,
		description,
		ogType: type,
		ogImage: imageUrl,
		ogImageAlt: title,
		...(width && height ? { ogImageWidth: width, ogImageHeight: height } : {}),
		...(keywords ? { keywords } : {}),
		twitterCard: "summary_large_image",
		twitterImage: imageUrl,
		twitterImageAlt: title,
		...(robots ? { robots } : {}),
	})
}

type Locale = "fr" | "en"
interface DeepLResponse {
	translations: { text: string; detected_source_language: string }[]
}

async function deepl(text: string[], target: Locale, source?: Locale) {
	const key = useRuntimeConfig().deeplApiKey
	if (!key)
		throw createError({ statusCode: 503, statusMessage: "DeepL is not configured" })
	const host = key.endsWith(":fx") ? "api-free.deepl.com" : "api.deepl.com"

	try {
		return await $fetch<DeepLResponse>(`https://${host}/v2/translate`, {
			method: "POST",
			headers: { Authorization: `DeepL-Auth-Key ${key}` },
			body: {
				text,
				target_lang: target === "en" ? "EN-GB" : "FR",
				source_lang: source?.toUpperCase(),
			},
			timeout: 10_000,
		})
	} catch (error) {
		console.error("DeepL request failed:", error)
		throw createError({ statusCode: 502, statusMessage: "DeepL request failed" })
	}
}

const otherLocale = (locale: Locale): Locale => (locale === "fr" ? "en" : "fr")

const format = (sourceLocale: Locale, result: DeepLResponse) => ({
	sourceLocale,
	texts: result.translations.map((t) => t.text),
})

export async function translatePair(texts: string[], source?: Locale) {
	if (source) return format(source, await deepl(texts, otherLocale(source), source))

	const auto = await deepl(texts, "fr")
	const detected = auto.translations[0]?.detected_source_language.toLowerCase()
	if (detected === "en") return format("en", auto)

	if (detected !== "fr")
		throw createError({
			statusCode: 422,
			statusMessage: "Language not detected, choose FR or EN",
		})

	return format("fr", await deepl(texts, "en", "fr"))
}

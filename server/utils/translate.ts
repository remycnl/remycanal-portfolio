type Locale = "fr" | "en"
interface DeepLResponse {
	translations: { text: string; detected_source_language: string }[]
}

async function deepl(text: string[], target: Locale, source?: Locale) {
	const key = useRuntimeConfig().deeplApiKey
	if (!key)
		throw createError({ statusCode: 503, statusMessage: "DeepL is not configured" })
	const host = key.endsWith(":fx") ? "api-free.deepl.com" : "api.deepl.com"
	return $fetch<DeepLResponse>(`https://${host}/v2/translate`, {
		method: "POST",
		headers: { Authorization: `DeepL-Auth-Key ${key}` },
		body: {
			text,
			target_lang: target === "en" ? "EN-GB" : "FR",
			source_lang: source?.toUpperCase(),
		},
		timeout: 10_000,
	})
}

export async function translatePair(texts: string[], source?: Locale) {
	let result = await deepl(texts, source === "fr" ? "en" : "fr", source)
	const detected =
		source ?? result.translations[0]?.detected_source_language.toLowerCase()
	if (detected !== "fr" && detected !== "en")
		throw createError({ statusCode: 422, statusMessage: "Unsupported language" })
	if (!source && detected === "fr") result = await deepl(texts, "en", "fr")
	return {
		sourceLocale: detected as Locale,
		texts: result.translations.map((t) => t.text),
	}
}

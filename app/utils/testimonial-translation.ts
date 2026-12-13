export type SourceLocale = "fr" | "en"
export type Translations = Partial<
	Record<SourceLocale, { message: string; role: string }>
>

const normalize = (text: string) => text.replace(/\s+/g, " ").trim().toLowerCase()

export function availableTranslation(
	item: {
		message?: string | null
		source_locale?: SourceLocale | null
		translations?: Translations | null
	},
	locale: string
) {
	const { message, source_locale, translations } = item
	if (!message?.trim() || !source_locale || source_locale === locale) return null
	const tr = translations?.[locale as SourceLocale]
	if (!tr?.message?.trim() || normalize(tr.message) === normalize(message)) return null
	return tr
}

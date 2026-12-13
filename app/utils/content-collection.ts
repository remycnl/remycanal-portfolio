import type { Collections } from "@nuxt/content"
import type { Locale } from "#i18n"

export type ContentBase = "blog" | "playground" | "work" | "resume"
export type CollectionName<B extends ContentBase = ContentBase> = `${B}_${Locale}` &
	keyof Collections

export function collectionName<B extends ContentBase>(base: B, locale: Locale) {
	return `${base}_${locale}` as CollectionName<B>
}

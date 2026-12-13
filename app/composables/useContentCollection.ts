export function useContentCollection() {
	const { locale } = useI18n()
	return {
		collection: <B extends ContentBase>(base: B) => collectionName(base, locale.value),
	}
}

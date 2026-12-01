export interface NextEntry {
	path: string
	title: string
	/** Position de la suivante, à partir de 1. */
	index: number
	total: number
}

type Collection = "blog" | "playground" | "work"
type Entry = { path: string; title: string }

/** `/work/foo/` et `/work/foo` désignent la même page. */
const clean = (path: string) => (path.length > 1 ? path.replace(/\/+$/, "") : path)

/**
 * L'entrée qui suit la page courante dans sa collection (la plus récente d'abord).
 * La dernière reboucle sur la première. `null` quand il n'y a nulle part où aller.
 *
 * La collection n'est interrogée qu'une fois, avec une clé commune à toutes ses pages : la
 * suivante s'en déduit, sans nouvelle requête à chaque navigation.
 */
export async function useNextEntry(collection: Collection) {
	const route = useRoute()

	const request = useAsyncData(
		`entries-${collection}`,
		async () =>
			(await queryCollection(collection)
				.order("date", "DESC")
				.select("path", "title")
				.all()) as Entry[],
		{ default: () => [] as Entry[] }
	)

	// Créé avant l'`await` : il reste rattaché au composant qui appelle.
	const next = computed<NextEntry | null>(() => {
		const entries = request.data.value
		const current = entries.findIndex((entry) => clean(entry.path) === clean(route.path))
		if (entries.length < 2 || current === -1) return null

		const index = (current + 1) % entries.length
		const { path, title } = entries[index]!
		return { path, title, index: index + 1, total: entries.length }
	})

	await request
	return next
}

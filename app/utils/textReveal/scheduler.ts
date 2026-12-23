import type { ImmediateEntry, QueuedSplit, SplitJob } from "./types"

const SPLIT_BATCH = 8
const LAZY_ROOT_MARGIN = "100% 100%"
const SPLIT_PHASES = ["read", "write", "measure", "apply"] as const

function createFrameBatcher<T>(flush: (items: T[]) => void, limit = Number.POSITIVE_INFINITY) {
	const queue: T[] = []
	let scheduled = false

	const run = () => {
		scheduled = false
		flush(queue.splice(0, limit))
		if (queue.length) schedule()
	}

	const schedule = () => {
		if (scheduled) return
		scheduled = true
		requestAnimationFrame(run)
	}

	return (item: T) => {
		queue.push(item)
		schedule()
	}
}

const queueImmediate = createFrameBatcher<ImmediateEntry>((entries) => {
	entries
		.filter(({ el }) => el.isConnected)
		.sort((a, b) =>
			a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
		)
		.forEach((entry, slot) => entry.resolve(slot))

	for (const { el, resolve } of entries) if (!el.isConnected) resolve(0)
})

export function claimImmediateSlot(el: HTMLElement): Promise<number> {
	return new Promise((resolve) => queueImmediate({ el, resolve }))
}

const queueSplit = createFrameBatcher<QueuedSplit>((tasks) => {
	const alive = new Set(tasks.filter((task) => !task.signal.aborted))

	for (const phase of SPLIT_PHASES) {
		for (const task of alive) {
			try {
				task.job[phase]()
			} catch (error) {
				console.error("[text-reveal] échec du découpage :", error)
				alive.delete(task)
			}
		}
	}

	for (const task of tasks) task.resolve(alive.has(task))
}, SPLIT_BATCH)

export function runSplit(job: SplitJob, signal: AbortSignal): Promise<boolean> {
	return new Promise((resolve) => queueSplit({ job, signal, resolve }))
}

const nearCallbacks = new WeakMap<Element, () => void>()
let nearObserver: IntersectionObserver | undefined

function getNearObserver() {
	nearObserver ??= new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) nearCallbacks.get(entry.target)?.()
			}
		},
		{ rootMargin: LAZY_ROOT_MARGIN }
	)
	return nearObserver
}

export function waitNearViewport(el: HTMLElement, signal: AbortSignal): Promise<void> {
	if (typeof IntersectionObserver === "undefined") return Promise.resolve()

	const observer = getNearObserver()

	return new Promise((resolve) => {
		const done = () => {
			observer.unobserve(el)
			nearCallbacks.delete(el)
			signal.removeEventListener("abort", done)
			resolve()
		}

		nearCallbacks.set(el, done)
		signal.addEventListener("abort", done, { once: true })
		observer.observe(el)
	})
}
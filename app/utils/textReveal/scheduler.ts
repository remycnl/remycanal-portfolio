import type { ImmediateEntry, QueuedSplit, SplitJob, SplitSchedule } from "./types"

const FRAME_BUDGET_MS = 4
const IDLE_TIMEOUT_MS = 120
const IDLE_RESERVE_MS = 1
const INITIAL_MS_PER_WEIGHT = 0.003
const MIN_MS_PER_WEIGHT = 0.0005
const MAX_MS_PER_WEIGHT = 0.05
const LEARNING_RATE = 0.3
const LAZY_ROOT_MARGIN = "100% 100%"
const SPLIT_PHASES = ["read", "write", "measure", "apply"] as const

function createFrameBatcher<T>(flush: (items: T[]) => void) {
	let queue: T[] = []

	return (item: T) => {
		if (queue.push(item) > 1) return

		requestAnimationFrame(() => {
			const items = queue
			queue = []
			flush(items)
		})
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

let msPerWeight = INITIAL_MS_PER_WEIGHT

function runPhases(tasks: QueuedSplit[]) {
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

	let weight = 0
	for (const task of alive) weight += task.weight
	return weight
}

function takeBatch(queue: QueuedSplit[], budgetMs: number) {
	const batch: QueuedSplit[] = []
	let predicted = 0

	for (let next = queue[0]; next; next = queue[0]) {
		const cost = next.weight * msPerWeight
		if (batch.length && predicted + cost > budgetMs) break

		batch.push(next)
		queue.shift()
		predicted += cost
	}

	return batch
}

function learn(weight: number, elapsedMs: number) {
	if (weight <= 0 || elapsedMs <= 0) return

	const sample = elapsedMs / weight
	const next = msPerWeight * (1 - LEARNING_RATE) + sample * LEARNING_RATE

	msPerWeight = Math.min(MAX_MS_PER_WEIGHT, Math.max(MIN_MS_PER_WEIGHT, next))
}

function createSplitQueue(schedule: (run: (budgetMs: number) => void) => void) {
	const queue: QueuedSplit[] = []
	let scheduled = false

	const arm = () => {
		if (scheduled || !queue.length) return

		scheduled = true
		schedule(run)
	}

	function run(budgetMs: number) {
		scheduled = false

		const batch = takeBatch(queue, budgetMs)
		const started = performance.now()
		const weight = runPhases(batch)

		learn(weight, performance.now() - started)
		arm()
	}

	return (task: QueuedSplit) => {
		queue.push(task)
		arm()
	}
}

const enqueueUrgent = createSplitQueue((run) => {
	requestAnimationFrame(() => run(FRAME_BUDGET_MS))
})

const enqueueIdle = createSplitQueue((run) => {
	if (typeof requestIdleCallback !== "function") {
		requestAnimationFrame(() => run(FRAME_BUDGET_MS))
		return
	}

	requestIdleCallback(
		(deadline) => run(Math.max(deadline.timeRemaining() - IDLE_RESERVE_MS, 0)),
		{ timeout: IDLE_TIMEOUT_MS }
	)
})

export function runSplit(
	job: SplitJob,
	signal: AbortSignal,
	{ weight, urgent }: SplitSchedule
): Promise<boolean> {
	return new Promise((resolve) => {
		const task: QueuedSplit = { job, signal, resolve, weight, urgent }

		if (urgent) enqueueUrgent(task)
		else enqueueIdle(task)
	})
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

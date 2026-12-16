import type { Directive, DirectiveBinding } from "vue"
import { createRevealTrigger } from "@/utils/revealTrigger"
import { readThemeColor } from "@/utils/theme/readThemeColor"

interface RevealSequence {
	/** Résolue quand le reveal peut jouer. Le texte reste masqué (phase `idle`) tant qu'elle ne l'est pas. */
	opened: Promise<void>
}

interface TextRevealOptions {
	/** Vitesse de propagation en caractères/seconde (plafonnée par MAX_TOTAL sur les longs textes). */
	speed?: number
	/** Irrégularité du rythme entre caractères (0 = régulier, 1 = très organique). */
	jitter?: number
	/** Point de déclenchement ScrollTrigger. Si omis, calculé selon la taille d'écran (voir createRevealTrigger). */
	start?: string
	/** Couleur d'accent : nom du token `--color-*` du @theme (`"lime"`, `"violet"`…), `--color-x`, `var(--color-x)` ou couleur CSS. Par défaut `"lime"`. */
	theme?: string
	/**
	 * Délai (s) entre le démarrage de chaque bloc enfant (effet cascade).
	 * Par défaut, les blocs sont les enfants directs de l'élément. On peut les désigner avec
	 * `data-text-reveal-block` : la valeur `words` révèle le bloc mot par mot (bien plus léger pour un
	 * long texte). Au-delà de MAX_CHAR_UNITS caractères, le mot par mot est appliqué automatiquement.
	 */
	childStagger?: number
	/** Si true, traite tout l'élément comme un seul bloc au lieu de découper par enfants. */
	singlePhrase?: boolean
	/** Si true, la directive ne fait rien : le texte reste affiché normalement (SSR inclus). */
	disabled?: boolean
	/** Si true, ignore `start` et joue le reveal dès que tous les waits sont terminés, sans attendre le scroll. */
	immediate?: boolean
	/** Décalage (s) entre éléments `immediate` démarrant dans la même vague, dans l'ordre du DOM. Par défaut 0.12. */
	immediateStagger?: number
	/** Décalage fixe (s) ajouté avant le démarrage du reveal. Par défaut 0. */
	delay?: number
	/**
	 * Si true (défaut), le texte n'est mesuré et découpé que lorsque l'élément approche du viewport
	 * (un écran d'avance). Sans effet pour `immediate` et `sequence`, qui démarrent tout de suite.
	 * À mettre à false pour un élément `display: contents` (aucune boîte à observer).
	 */
	lazy?: boolean
	/**
	 * Délègue le déclenchement à l'appelant (ex. une grille qui révèle ligne par ligne). Évaluée une fois
	 * la mise en page stable, avant le découpage du texte. Quand elle est fournie, ni le ScrollTrigger
	 * de la directive ni `immediate` ne sont utilisés : le reveal joue quand `opened` se résout.
	 */
	sequence?: (el: HTMLElement) => RevealSequence
}

type TextRevealDirective = Directive<HTMLElement, TextRevealOptions | undefined>
type TextRevealBinding = DirectiveBinding<TextRevealOptions | undefined>

declare module "vue" {
	interface GlobalDirectives {
		vTextReveal: TextRevealDirective
	}
}

type Phase = "idle" | "playing" | "done"

const MAX_TOTAL = 1.8
const WORD_GAP = 0.35
const PUNCT_GAP = 4
const PUNCT_END = /[.,;:!?…]$/
const REVEAL_DURATION = 1.2
const APPEAR_PERCENT = 18
const MAX_CHAR_UNITS = 220
const REVERT_SPLIT_WHEN_DONE = true
const START_DELAY = 0.05
const WORD_LENGTH = 5
const IMMEDIATE_STAGGER = 0.12

const LAZY_ROOT_MARGIN = "100% 100%"

const WORD_CLASS = "text-reveal-word"
const CHAR_CLASS = "text-reveal-char"
const UNIT_CLASS = "text-reveal-unit"
const ANIMATION_NAME = "text-reveal-in"
const SKIPPED_PARENTS = "script, style, noscript, textarea, svg"
const WHITESPACE_RUN = /(\s+)/
const WHITESPACE_ONLY = /^\s+$/
const HAS_TEXT = /\S/

const APPEAR_EASE = "cubic-bezier(.2,.8,.2,1)"
const COLOR_EASE = "cubic-bezier(.25,1,.5,1)"
const FOLLOW_EASE = "cubic-bezier(.34,1.56,.64,1)"
const FOLLOW_FADE_DURATION = 0.4
const FOLLOW_SCALE_DURATION = 0.6
const FOLLOW_FROM_SCALE = 0.6

const REVEAL_CSS = `
.${CHAR_CLASS},.${UNIT_CLASS},.${WORD_CLASS}{display:inline !important}
.${CHAR_CLASS},.${UNIT_CLASS}{opacity:0}
[data-text-reveal="done"] .${CHAR_CLASS},[data-text-reveal="done"] .${UNIT_CLASS}{
	opacity:1;
	animation:none;
}
[data-text-reveal="playing"] .${CHAR_CLASS},[data-text-reveal="playing"] .${UNIT_CLASS}{
	animation:${ANIMATION_NAME} ${REVEAL_DURATION}s linear forwards;
}
@keyframes ${ANIMATION_NAME}{
	0%{opacity:0;color:var(--tr-accent);animation-timing-function:${APPEAR_EASE}}
	${APPEAR_PERCENT}%{opacity:1;color:var(--tr-accent);animation-timing-function:${COLOR_EASE}}
	100%{opacity:1}
}
@media (prefers-reduced-motion:no-preference){
	[data-reveal-follow]{
		transition:opacity ${FOLLOW_FADE_DURATION}s ${COLOR_EASE},scale ${FOLLOW_SCALE_DURATION}s ${FOLLOW_EASE};
	}
	:not(:has(>[data-text-reveal="playing"],>[data-text-reveal="done"]))>[data-reveal-follow]{
		opacity:0;
		scale:${FOLLOW_FROM_SCALE};
	}
}
`

const segmenter =
	typeof Intl !== "undefined" && "Segmenter" in Intl
		? new Intl.Segmenter(undefined, { granularity: "grapheme" })
		: null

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

interface ImmediateEntry {
	el: HTMLElement
	resolve: (slot: number) => void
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

function claimImmediateSlot(el: HTMLElement): Promise<number> {
	return new Promise((resolve) => queueImmediate({ el, resolve }))
}

interface SplitJob {
	/** Mesures avant découpage. */
	read: () => void
	/** Découpage du DOM. */
	write: () => void
	/** Mesures après découpage. */
	measure: () => void
	/** Écritures de style (compensation, délais d'animation). */
	apply: () => void
}

interface QueuedSplit {
	job: SplitJob
	signal: AbortSignal
	resolve: (ok: boolean) => void
}

const SPLIT_PHASES = ["read", "write", "measure", "apply"] as const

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
})

function runSplit(job: SplitJob, signal: AbortSignal): Promise<boolean> {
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

function waitNearViewport(el: HTMLElement, signal: AbortSignal): Promise<void> {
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

interface Point {
	x: number
	y: number
}

interface Token {
	value: string
	glyphs: string[] | null
}

interface TextPart {
	node: Text
	tokens: Token[]
}

interface Replacement {
	original: Text
	nodes: Node[]
}

interface SplitResult {
	words: HTMLElement[]
	chars: HTMLElement[]
	restore: () => void
}

interface SplitPlan {
	block: HTMLElement
	byWords: boolean
	offset: number
	parts: TextPart[]
	before: Point[]
	split?: SplitResult
	rects: DOMRect[]
}

function getTextBlocks(el: HTMLElement): HTMLElement[] {
	const marked = Array.from(el.querySelectorAll<HTMLElement>("[data-text-reveal-block]"))
	if (marked.length) return marked

	const children = Array.from(el.children).filter(
		(child): child is HTMLElement =>
			child instanceof HTMLElement && HAS_TEXT.test(child.textContent ?? "")
	)
	return children.length > 1 ? children : [el]
}

function graphemes(word: string): string[] {
	return segmenter
		? Array.from(segmenter.segment(word), (part) => part.segment)
		: Array.from(word)
}

function tokenize(text: string, byWords: boolean): Token[] {
	return text
		.split(WHITESPACE_RUN)
		.filter(Boolean)
		.map((value) => ({
			value,
			glyphs: WHITESPACE_ONLY.test(value) ? null : byWords ? [value] : graphemes(value),
		}))
}

function collectTextParts(root: HTMLElement, byWords: boolean): TextPart[] {
	const parts: TextPart[] = []
	const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
		acceptNode: (node) =>
			HAS_TEXT.test(node.nodeValue ?? "") && !node.parentElement?.closest(SKIPPED_PARENTS)
				? NodeFilter.FILTER_ACCEPT
				: NodeFilter.FILTER_REJECT,
	})

	for (let node = walker.nextNode(); node; node = walker.nextNode()) {
		parts.push({ node: node as Text, tokens: tokenize(node.nodeValue ?? "", byWords) })
	}
	return parts
}

function measureOriginal(parts: TextPart[]): Point[] {
	const points: Point[] = []
	const range = document.createRange()

	for (const { node, tokens } of parts) {
		let offset = 0

		for (const { value, glyphs } of tokens) {
			let cursor = offset

			for (const glyph of glyphs ?? []) {
				range.setStart(node, cursor)
				range.setEnd(node, cursor + glyph.length)
				const { left, top } = range.getBoundingClientRect()
				points.push({ x: left, y: top })
				cursor += glyph.length
			}
			offset += value.length
		}
	}
	return points
}

function createSpan(className: string, text?: string): HTMLSpanElement {
	const span = document.createElement("span")
	span.className = className
	if (text !== undefined) span.textContent = text
	return span
}

function splitTextParts(parts: TextPart[], byWords: boolean): SplitResult {
	const words: HTMLElement[] = []
	const chars: HTMLElement[] = []
	const replacements: Replacement[] = []

	for (const { node: original, tokens } of parts) {
		const nodes = tokens.map(({ value, glyphs }): Node => {
			if (!glyphs) return document.createTextNode(value)

			const word = byWords ? createSpan(UNIT_CLASS, value) : createSpan(WORD_CLASS)
			word.style.letterSpacing = "inherit"
			words.push(word)

			if (!byWords) {
				for (const glyph of glyphs) {
					const char = createSpan(CHAR_CLASS, glyph)
					word.append(char)
					chars.push(char)
				}
			}
			return word
		})

		original.replaceWith(...nodes)
		replacements.push({ original, nodes })
	}

	const restore = () => {
		for (const { original, nodes } of replacements) {
			const anchor = nodes.find((node) => node.parentNode)
			anchor?.parentNode?.insertBefore(original, anchor)
			for (const node of nodes) node.parentNode?.removeChild(node)
		}
	}

	return { words, chars, restore }
}

function compensate(units: HTMLElement[], before: Point[], rects: DOMRect[]) {
	if (units.length !== before.length || units.length !== rects.length) return

	units.forEach((unit, i) => {
		const from = before[i]
		const to = rects[i]
		if (!from || !to) return

		const dx = from.x - to.left
		const dy = from.y - to.top
		if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return

		unit.style.position = "relative"
		unit.style.left = `${dx.toFixed(3)}px`
		unit.style.top = `${dy.toFixed(3)}px`
	})
}

interface DelayOptions {
	speed: number
	jitter: number
	offset: number
	wordCount: number
}

function applyDelays(
	units: HTMLElement[],
	{ speed, jitter, offset, wordCount }: DelayOptions
) {
	const wordMode = wordCount === 0

	let pauses = 0
	for (const unit of units) if (PUNCT_END.test(unit.textContent ?? "")) pauses++

	const step = Math.min(
		1 / speed,
		MAX_TOTAL / (units.length + wordCount * WORD_GAP + pauses * PUNCT_GAP)
	)

	let time = offset
	let noise = 0
	let lastStart = offset

	units.forEach((unit, i) => {
		lastStart = time
		unit.style.animationDelay = `${time.toFixed(3)}s`

		noise = noise * 0.65 + (Math.random() * 2 - 1) * 0.35
		time += step * Math.max(0.25, 1 + noise * jitter * 2)

		const next = units[i + 1]
		if (!next) return

		if (wordMode || next.parentElement !== unit.parentElement) {
			if (!wordMode) time += step * WORD_GAP
			if (PUNCT_END.test(unit.textContent ?? "")) time += step * PUNCT_GAP
		}
	})

	return { time: lastStart, unit: units.at(-1) }
}

function resolveAccent(theme = "lime"): string {
	const value = theme.trim()
	const token = /^[a-z][\w-]*$/i.test(value) ? `--color-${value}` : value
	return readThemeColor(token, "currentColor")
}

function hasFollower(el: HTMLElement) {
	return Array.from(el.parentElement?.children ?? []).some(
		(sibling) => sibling !== el && sibling.hasAttribute("data-reveal-follow")
	)
}

function setPhase(el: HTMLElement, phase: Phase) {
	el.dataset.textReveal = phase
}

function showImmediately(el: HTMLElement) {
	setPhase(el, "done")
	el.style.opacity = "1"
}

function hide(el: HTMLElement, binding: TextRevealBinding) {
	if (!binding.value?.disabled) el.style.opacity = "0"
}

export default defineNuxtPlugin({
	name: "text-reveal",
	setup(nuxtApp) {
		const fontsReady = useFontsReady()
		const controllers = new WeakMap<HTMLElement, AbortController>()

		useHead({ style: [{ key: "text-reveal", textContent: REVEAL_CSS }] })

		async function initReveal(
			el: HTMLElement,
			options: TextRevealOptions,
			signal: AbortSignal
		) {
			const {
				speed = 90,
				jitter = 0.2,
				start,
				theme,
				childStagger = 0.08,
				singlePhrase = false,
				immediate = false,
				immediateStagger = IMMEDIATE_STAGGER,
				delay = 0,
				lazy = true,
				sequence,
			} = options

			await waitForAppReady()
			await waitForPageTransition()
			if (signal.aborted) return

			await waitForFontsReady(fontsReady)
			if (signal.aborted) return

			if (lazy && !immediate && !sequence) {
				await waitNearViewport(el, signal)
				if (signal.aborted) return
			}

			const sequenced = sequence?.(el)
			const isImmediate = immediate && !sequenced

			const slot = isImmediate ? await claimImmediateSlot(el) : 0
			if (signal.aborted) return

			const baseDelay = START_DELAY + delay + slot * immediateStagger
			const forceWords = (el.textContent ?? "").length > MAX_CHAR_UNITS
			const blocks = singlePhrase ? [el] : getTextBlocks(el)

			const plans: SplitPlan[] = blocks.map((block, i) => ({
				block,
				byWords: forceWords || block.dataset.textRevealBlock === "words",
				offset: baseDelay + i * childStagger,
				parts: [],
				before: [],
				rects: [],
			}))

			let accent = ""
			let lastStart = 0
			let lastUnit: HTMLElement | undefined

			const restore = () => {
				for (const plan of plans) plan.split?.restore()
			}

			const ok = await runSplit(
				{
					read() {
						accent = resolveAccent(theme)

						for (const plan of plans) {
							plan.parts = collectTextParts(plan.block, plan.byWords)
							plan.before = measureOriginal(plan.parts)
						}
					},

					write() {
						for (const plan of plans)
							plan.split = splitTextParts(plan.parts, plan.byWords)
					},

					measure() {
						for (const plan of plans) {
							const units = plan.byWords ? plan.split?.words : plan.split?.chars
							plan.rects = (units ?? []).map((unit) => unit.getBoundingClientRect())
						}
					},

					apply() {
						el.style.setProperty("--tr-accent", accent)

						for (const { split, byWords, before, rects, offset } of plans) {
							if (!split) continue
							const units = byWords ? split.words : split.chars

							compensate(units, before, rects)

							const last = applyDelays(units, {
								speed: byWords ? speed / WORD_LENGTH : speed,
								jitter,
								offset,
								wordCount: byWords ? 0 : split.words.length,
							})

							if (last.unit && last.time >= lastStart) {
								lastStart = last.time
								lastUnit = last.unit
							}
						}
					},
				},
				signal
			)

			if (signal.aborted) return

			if (!ok) {
				restore()
				el.style.opacity = "1"
				return
			}

			if (!lastUnit) {
				showImmediately(el)
				return
			}

			setPhase(el, "idle")

			const revertWhenDone = REVERT_SPLIT_WHEN_DONE && !hasFollower(el)

			const onEnd = (event: AnimationEvent) => {
				if (event.target !== lastUnit || event.animationName !== ANIMATION_NAME) return

				el.removeEventListener("animationend", onEnd)
				setPhase(el, "done")
				if (revertWhenDone) restore()
			}
			el.addEventListener("animationend", onEnd, { signal })

			const play = () => {
				if (!signal.aborted && el.dataset.textReveal === "idle") setPhase(el, "playing")
			}

			el.style.opacity = "1"

			if (sequenced) {
				void sequenced.opened.then(play, play)
				return
			}

			if (isImmediate) {
				play()
				return
			}

			const { ScrollTrigger } = useGsap()
			const killTrigger = createRevealTrigger(ScrollTrigger, el, play, start)
			if (killTrigger) signal.addEventListener("abort", killTrigger, { once: true })
		}

		const textReveal: TextRevealDirective = {
			getSSRProps(binding) {
				return binding.value?.disabled ? {} : { style: { opacity: 0 } }
			},

			created: hide,
			beforeMount: hide,

			mounted(el, binding) {
				if (binding.value?.disabled || controllers.has(el)) return

				if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
					el.style.opacity = "1"
					return
				}

				const controller = new AbortController()
				controllers.set(el, controller)

				initReveal(el, binding.value ?? {}, controller.signal).catch((error) => {
					console.error("[text-reveal]", error)
					if (!controller.signal.aborted) showImmediately(el)
				})
			},

			unmounted(el) {
				controllers.get(el)?.abort()
				controllers.delete(el)
			},
		}

		nuxtApp.vueApp.directive("text-reveal", textReveal)
	},
})

import type { Directive, DirectiveBinding } from "vue"
import { createRevealTrigger } from "@/utils/revealTrigger"
import { readThemeColor } from "@/utils/theme/readThemeColor"

/**
 * Principe : le texte d'origine n'est JAMAIS modifié (ni découpé, ni déplacé, ni remplacé).
 *
 * Il reste dans le flux, rendu normalement par le navigateur, mais invisible
 * (`-webkit-text-fill-color: transparent`). Sa largeur, ses retours à la ligne, son crénage et la taille
 * de ses conteneurs sont donc strictement ceux du rendu final, dans toutes les langues et à toutes les tailles.
 *
 * L'animation se joue sur un calque `position: absolute` (hors flux, donc sans aucun effet sur la mise en
 * page) qui contient une copie du texte, caractère par caractère (ou mot par mot). Chaque morceau est placé
 * exactement sur la position mesurée du texte réel. À la fin, le calque est simplement retiré et le texte
 * réel est affiché : il n'y a aucun changement de mise en page à ce moment-là.
 *
 * Garde-fous : si la largeur de la fenêtre, la taille de l'élément ou son contenu change pendant le reveal,
 * ou si `animationend` n'arrive jamais, le reveal est terminé immédiatement (le texte n'est jamais laissé
 * invisible ni mal placé).
 */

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
	 * Si true (défaut), le texte n'est mesuré que lorsque l'élément approche du viewport
	 * (un écran d'avance). Sans effet pour `immediate` et `sequence`, qui démarrent tout de suite.
	 * À mettre à false pour un élément `display: contents` (aucune boîte à observer).
	 */
	lazy?: boolean
	/**
	 * Délègue le déclenchement à l'appelant (ex. une grille qui révèle ligne par ligne). Évaluée une fois
	 * la mise en page stable, avant la mesure du texte. Quand elle est fournie, ni le ScrollTrigger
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
const START_DELAY = 0.05
const WORD_LENGTH = 5
const IMMEDIATE_STAGGER = 0.12
const FINISH_MARGIN_MS = 400

const LAZY_ROOT_MARGIN = "100% 100%"

const LAYER_CLASS = "text-reveal-layer"
const GLYPH_CLASS = "text-reveal-glyph"
const ANIMATION_NAME = "text-reveal-in"
const SKIPPED_PARENTS = `script, style, noscript, textarea, svg, .${LAYER_CLASS}`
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
[data-text-reveal="idle"],[data-text-reveal="playing"]{-webkit-text-fill-color:transparent}
.${LAYER_CLASS}{
	position:absolute;
	width:0;
	height:0;
	overflow:visible;
	pointer-events:none;
	-webkit-user-select:none;
	user-select:none;
}
.${GLYPH_CLASS}{
	position:absolute;
	left:0;
	top:0;
	width:max-content;
	white-space:pre;
	overflow-wrap:normal;
	word-break:normal;
	hyphens:none;
	text-indent:0;
	opacity:0;
	transition:none;
	pointer-events:none;
	-webkit-text-fill-color:currentcolor;
}
[data-text-reveal="playing"] .${GLYPH_CLASS}{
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
	/** Mesures du texte réel (aucune écriture dans le DOM). */
	read: () => void
	/** Ajout des calques hors flux. */
	write: () => void
	/** Mesures des morceaux du calque. */
	measure: () => void
	/** Écritures de style (positions, délais d'animation). */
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

/** Un morceau animé du calque : un caractère (mode lettres) ou un mot / un bout de mot par ligne (mode mots). */
interface Run {
	/** Élément qui contient le texte réel : le calque y est ajouté pour hériter exactement de ses styles. */
	parent: HTMLElement
	/** Copie du morceau dans le calque. */
	el: HTMLSpanElement
	text: string
	/** Longueur du premier graphème : sert à mesurer l'origine de la même façon avant et après. */
	head: number
	/** Identifiant du mot d'origine (pour les pauses entre mots). */
	word: number
	/** Origine mesurée du texte réel (viewport). */
	x: number
	y: number
	/** Décalage à appliquer à la copie pour qu'elle recouvre exactement le texte réel. */
	dx: number
	dy: number
}

type Piece = Pick<Run, "text" | "head" | "x" | "y">

interface SplitPlan {
	block: HTMLElement
	byWords: boolean
	offset: number
	runs: Run[]
	layers: HTMLElement[]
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

function createSpan(className: string, text?: string): HTMLSpanElement {
	const span = document.createElement("span")
	span.className = className
	if (text !== undefined) span.textContent = text
	return span
}

function boxOf(range: Range, node: Text, start: number, end: number): DOMRect {
	range.setStart(node, start)
	range.setEnd(node, end)
	return range.getBoundingClientRect()
}

function isRendered(box: DOMRect) {
	return box.width > 0 || box.height > 0
}

function sameLine(a: DOMRect, b: DOMRect) {
	return Math.abs(a.top - b.top) < Math.max(a.height, b.height) / 2
}

function measureChars(range: Range, node: Text, offset: number, token: string): Piece[] {
	const pieces: Piece[] = []
	let cursor = offset

	for (const glyph of graphemes(token)) {
		const box = boxOf(range, node, cursor, cursor + glyph.length)
		if (isRendered(box)) {
			pieces.push({ text: glyph, head: glyph.length, x: box.left, y: box.top })
		}
		cursor += glyph.length
	}
	return pieces
}

function measureWord(range: Range, node: Text, offset: number, token: string): Piece[] {
	const glyphs = graphemes(token)
	const first = glyphs[0] ?? ""
	const last = glyphs.at(-1) ?? first
	const end = offset + token.length

	const firstBox = boxOf(range, node, offset, offset + first.length)
	if (!isRendered(firstBox)) return []

	const lastBox = glyphs.length > 1 ? boxOf(range, node, end - last.length, end) : firstBox

	if (isRendered(lastBox) && sameLine(firstBox, lastBox)) {
		return [{ text: token, head: first.length, x: firstBox.left, y: firstBox.top }]
	}

	const pieces: Piece[] = []
	let current: Piece | undefined
	let currentBox: DOMRect | undefined
	let cursor = offset

	for (const glyph of glyphs) {
		const box = boxOf(range, node, cursor, cursor + glyph.length)
		cursor += glyph.length

		if (!isRendered(box)) {
			if (current) current.text += glyph
			continue
		}

		if (!current || !currentBox || !sameLine(currentBox, box)) {
			current = { text: glyph, head: glyph.length, x: box.left, y: box.top }
			currentBox = box
			pieces.push(current)
		} else {
			current.text += glyph
		}
	}
	return pieces
}

function measureRuns(block: HTMLElement, byWords: boolean): Run[] {
	const runs: Run[] = []
	const range = document.createRange()
	const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, {
		acceptNode: (node) =>
			HAS_TEXT.test(node.nodeValue ?? "") && !node.parentElement?.closest(SKIPPED_PARENTS)
				? NodeFilter.FILTER_ACCEPT
				: NodeFilter.FILTER_REJECT,
	})

	let word = 0

	for (let node = walker.nextNode(); node; node = walker.nextNode()) {
		const text = node as Text
		const parent = text.parentElement
		if (!parent) continue

		let offset = 0

		for (const token of (text.nodeValue ?? "").split(WHITESPACE_RUN)) {
			if (token && !WHITESPACE_ONLY.test(token)) {
				const pieces = byWords
					? measureWord(range, text, offset, token)
					: measureChars(range, text, offset, token)

				for (const piece of pieces) {
					runs.push({
						...piece,
						parent,
						word,
						el: createSpan(GLYPH_CLASS, piece.text),
						dx: 0,
						dy: 0,
					})
				}
				word++
			}
			offset += token.length
		}
	}
	return runs
}

function mountLayers(runs: Run[]): HTMLElement[] {
	const layers = new Map<HTMLElement, HTMLElement>()

	for (const run of runs) {
		let layer = layers.get(run.parent)
		if (!layer) {
			layer = createSpan(LAYER_CLASS)
			layer.setAttribute("aria-hidden", "true")
			layers.set(run.parent, layer)
		}
		layer.append(run.el)
	}

	for (const [parent, layer] of layers) parent.append(layer)
	return Array.from(layers.values())
}

function measureOffsets(runs: Run[]) {
	const range = document.createRange()

	for (const run of runs) {
		const node = run.el.firstChild
		if (!(node instanceof Text)) continue

		const box = boxOf(range, node, 0, run.head)
		run.dx = run.x - box.left
		run.dy = run.y - box.top
	}
}

function applyOffsets(runs: Run[]) {
	for (const run of runs) {
		run.el.style.left = `${run.dx.toFixed(3)}px`
		run.el.style.top = `${run.dy.toFixed(3)}px`
	}
}

interface DelayOptions {
	speed: number
	jitter: number
	offset: number
	byWords: boolean
}

function applyDelays(runs: Run[], { speed, jitter, offset, byWords }: DelayOptions) {
	let pauses = 0
	for (const run of runs) if (PUNCT_END.test(run.text)) pauses++

	const wordCount = byWords ? 0 : new Set(runs.map((run) => run.word)).size

	const step = Math.min(
		1 / speed,
		MAX_TOTAL / (runs.length + wordCount * WORD_GAP + pauses * PUNCT_GAP)
	)

	let time = offset
	let noise = 0
	let lastStart = offset

	runs.forEach((run, i) => {
		lastStart = time
		run.el.style.animationDelay = `${time.toFixed(3)}s`

		noise = noise * 0.65 + (Math.random() * 2 - 1) * 0.35
		time += step * Math.max(0.25, 1 + noise * jitter * 2)

		const next = runs[i + 1]
		if (!next) return

		if (byWords || next.word !== run.word) {
			if (!byWords) time += step * WORD_GAP
			if (PUNCT_END.test(run.text)) time += step * PUNCT_GAP
		}
	})

	return { time: lastStart, unit: runs.at(-1)?.el }
}

function resolveAccent(theme = "lime"): string {
	const value = theme.trim()
	const token = /^[a-z][\w-]*$/i.test(value) ? `--color-${value}` : value
	return readThemeColor(token, "currentColor")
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

function watchChanges(el: HTMLElement, onChange: () => void, signal: AbortSignal) {
	let viewportWidth = window.innerWidth

	window.addEventListener(
		"resize",
		() => {
			if (window.innerWidth === viewportWidth) return
			viewportWidth = window.innerWidth
			onChange()
		},
		{ signal }
	)

	if (typeof ResizeObserver !== "undefined") {
		let box: string | undefined

		const resizeObserver = new ResizeObserver(([entry]) => {
			if (!entry) return

			const next = `${entry.contentRect.width}x${entry.contentRect.height}`
			if (box === undefined) box = next
			else if (box !== next) onChange()
		})

		resizeObserver.observe(el)
		signal.addEventListener("abort", () => resizeObserver.disconnect(), { once: true })
	}

	if (typeof MutationObserver !== "undefined") {
		const mutationObserver = new MutationObserver(() => onChange())

		mutationObserver.observe(el, { childList: true, characterData: true, subtree: true })
		signal.addEventListener("abort", () => mutationObserver.disconnect(), { once: true })
	}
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
				runs: [],
				layers: [],
			}))

			let accent = ""
			let lastStart = 0
			let lastUnit: HTMLElement | undefined

			const removeLayers = () => {
				for (const plan of plans) for (const layer of plan.layers) layer.remove()
			}

			const ok = await runSplit(
				{
					read() {
						accent = resolveAccent(theme)

						for (const plan of plans) {
							plan.runs = measureRuns(plan.block, plan.byWords)
						}
					},

					write() {
						for (const plan of plans) plan.layers = mountLayers(plan.runs)
					},

					measure() {
						for (const plan of plans) measureOffsets(plan.runs)
					},

					apply() {
						el.style.setProperty("--tr-accent", accent)

						for (const plan of plans) {
							applyOffsets(plan.runs)

							const last = applyDelays(plan.runs, {
								speed: plan.byWords ? speed / WORD_LENGTH : speed,
								jitter,
								offset: plan.offset,
								byWords: plan.byWords,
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
				removeLayers()
				el.style.opacity = "1"
				return
			}

			if (!lastUnit) {
				removeLayers()
				showImmediately(el)
				return
			}

			const life = new AbortController()
			signal.addEventListener("abort", () => life.abort(), { once: true })

			const finish = () => {
				if (el.dataset.textReveal === "done") return

				life.abort()
				removeLayers()
				setPhase(el, "done")
			}

			setPhase(el, "idle")
			el.style.opacity = "1"

			el.addEventListener(
				"animationend",
				(event) => {
					if (event.target === lastUnit && event.animationName === ANIMATION_NAME) finish()
				},
				{ signal: life.signal }
			)

			watchChanges(el, finish, life.signal)

			const play = () => {
				if (life.signal.aborted || el.dataset.textReveal !== "idle") return

				setPhase(el, "playing")

				const timer = window.setTimeout(
					finish,
					(lastStart + REVEAL_DURATION) * 1000 + FINISH_MARGIN_MS
				)
				life.signal.addEventListener("abort", () => window.clearTimeout(timer), {
					once: true,
				})
			}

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
			if (killTrigger) life.signal.addEventListener("abort", killTrigger, { once: true })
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
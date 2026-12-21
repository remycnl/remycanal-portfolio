import type { Directive, DirectiveBinding } from "vue"
import {
	FOLLOW_ATTR,
	POP_CSS,
	POP_STATE_ATTR,
	getPopState,
	runPop,
	setPopState,
	type PopHandle,
	type PopTarget,
} from "@/utils/pop"
import { createRevealTrigger } from "@/utils/revealTrigger"
import { readThemeColor } from "@/utils/theme/readThemeColor"

interface RevealSequence {
	/** Résolue quand le reveal peut jouer. Le texte reste masqué (phase `idle`) tant qu'elle ne l'est pas. */
	opened: Promise<void>
}

interface TextRevealOptions {
	/**
	 * Vitesse de propagation minimale en caractères/seconde (les longs textes sont accélérés pour tenir dans
	 * MAX_TOTAL, les textes très courts sont ralentis pour que la vague reste visible).
	 */
	speed?: number
	/** Irrégularité du rythme du front de la vague (0 = régulier, 1 = très organique). */
	jitter?: number
	/** Point de déclenchement ScrollTrigger. Si omis, calculé selon la taille d'écran (voir createRevealTrigger). */
	start?: string
	/** Couleur d'accent : nom du token `--color-*` du @theme (`"lime"`, `"violet"`…), `--color-x`, `var(--color-x)` ou couleur CSS. Par défaut `"lime"`. */
	theme?: string
	/**
	 * Délai (s) entre le démarrage de chaque bloc (effet cascade). Les blocs sont les éléments
	 * `data-text-reveal-block` les plus externes, à défaut les enfants directs contenant du texte.
	 * Un bloc est une phrase : sa vague traverse toutes ses lignes sans interruption.
	 */
	childStagger?: number
	/** Si true, traite tout l'élément comme un seul bloc : une seule vague continue, `data-text-reveal-block` est ignoré. */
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

/**
 * Moment où un élément `data-reveal-follow` (HTML, SVG ou composant) apparaît : `start` avec les premiers
 * mots, `end` quand la vague atteint la fin du texte. Sans valeur (`data-reveal-follow`), le moment est
 * déduit de la position dans le DOM : avant le premier mot = `start`, après = `end`. Plusieurs éléments au
 * même moment s'enchaînent avec un léger décalage.
 *
 * Un follower appartient au `v-text-reveal` qui l'entoure. À défaut, au niveau le plus proche où un
 * `v-text-reveal` est enfant direct, à celui qui le précède dans le DOM (sinon au premier qui le suit). Il
 * peut donc être frère du texte, dans un conteneur frère, ou à l'intérieur de l'élément. Son propre texte
 * n'est jamais révélé comme du texte.
 */
type FollowMoment = "start" | "end"

type TextRevealDirective = Directive<HTMLElement, TextRevealOptions | undefined>
type TextRevealBinding = DirectiveBinding<TextRevealOptions | undefined>

declare module "vue" {
	interface GlobalDirectives {
		vTextReveal: TextRevealDirective
	}
}

type Phase = "pending" | "idle" | "playing" | "done"

const DEFAULT_SPEED = 90
const MAX_TOTAL = 1.8
const MIN_SWEEP = 0.8
const MIN_LINE_SWEEP = 0.35
const WORD_GAP = 0.35
const PUNCT_GAP = 4
const PUNCT_END = /[.,;:!?…]$/
const START_DELAY = 0.05
const IMMEDIATE_STAGGER = 0.12
const FINISH_MARGIN_MS = 400
const TAIL_SLOWDOWN = 0.35
const TAIL_MIN = 0.4
const TAIL_MAX = 0.9

const BAND_EM = 9
const BAND_MAX_SHARE = 0.65
const BAND_APPEAR_SHARE = 0.25
const ACCENT_HOLD = 0.18
const ACCENT_LINGER = 0.7
const BAND_PAD_EM = 0.35
const RAMP_STEPS = 12

const FOLLOW_LEAD = 0.2
const FOLLOW_STAGGER = 0.08

const PROBE_SPAN = 100
const LINEAR_EPSILON = 1e-6
const LAYOUT_UNIT = 64

const LAZY_ROOT_MARGIN = "100% 100%"

const LAYER_CLASS = "text-reveal-layer"
const LINE_CLASS = "text-reveal-line"
const DECO_CLASS = "text-reveal-deco"
const PROBE_CLASS = "text-reveal-probe"
const REVEAL_SELECTOR = "[data-text-reveal]"
const FOLLOW_SELECTOR = `[${FOLLOW_ATTR}]`
const BLOCK_SELECTOR = "[data-text-reveal-block]"
const SKIPPED_PARENTS = `script, style, noscript, textarea, svg, .${LAYER_CLASS}`
const WHITESPACE_RUN = /(\s+)/
const WHITESPACE_ONLY = /^\s+$/
const COLLAPSIBLE_SPACES = /[ \t\n\r\f]+/g
const ATOMIC_DISPLAY = /^inline-(block|flex|grid|table)$/
const HAS_TEXT = /\S/

const DECORATION_PROPS = [
	"text-decoration-style",
	"text-decoration-color",
	"text-decoration-thickness",
	"text-underline-offset",
	"text-underline-position",
	"text-decoration-skip-ink",
] as const

const REVEAL_CSS = `
[data-text-reveal="idle"],[data-text-reveal="playing"]{-webkit-text-fill-color:transparent}
[data-text-reveal="idle"] ${FOLLOW_SELECTOR},[data-text-reveal="playing"] ${FOLLOW_SELECTOR}{-webkit-text-fill-color:currentcolor}
[data-text-reveal="idle"],[data-text-reveal="idle"] :not(${FOLLOW_SELECTOR},${FOLLOW_SELECTOR} *),
[data-text-reveal="playing"],[data-text-reveal="playing"] :not(${FOLLOW_SELECTOR},${FOLLOW_SELECTOR} *){
	text-decoration-line:none !important;
	text-shadow:none !important;
}
.${LAYER_CLASS}{
	position:absolute;
	width:0;
	height:0;
	overflow:visible;
	pointer-events:none;
	-webkit-user-select:none;
	user-select:none;
}
.${PROBE_CLASS}{
	position:absolute;
	width:0;
	height:0;
	pointer-events:none;
}
.${LINE_CLASS},.${DECO_CLASS}{
	position:absolute;
	left:0;
	top:0;
	width:max-content;
	white-space:pre;
	overflow-wrap:normal;
	word-break:normal;
	hyphens:none;
	text-indent:0;
	text-shadow:none;
	-webkit-text-stroke:0;
	transition:none;
	pointer-events:none;
}
.${LINE_CLASS}{
	-webkit-text-fill-color:transparent;
	-webkit-background-clip:text;
	background-clip:text;
	background-repeat:no-repeat;
}
.${DECO_CLASS}{
	-webkit-text-fill-color:transparent;
}
@media (prefers-reduced-motion:no-preference){
	:has(>${REVEAL_SELECTOR}):not(:has(>[data-text-reveal="playing"],>[data-text-reveal="done"])) ${FOLLOW_SELECTOR}:not([${POP_STATE_ATTR}]),
	${REVEAL_SELECTOR}:not([data-text-reveal="playing"],[data-text-reveal="done"]) ${FOLLOW_SELECTOR}:not([${POP_STATE_ATTR}]){
		opacity:0;
	}
}
`

const segmenter =
	typeof Intl !== "undefined" && "Segmenter" in Intl
		? new Intl.Segmenter(undefined, { granularity: "grapheme" })
		: null

let revealSupported: boolean | undefined

function canReveal() {
	revealSupported ??=
		typeof CSS !== "undefined" &&
		typeof CSS.supports === "function" &&
		typeof Element !== "undefined" &&
		typeof Element.prototype.animate === "function" &&
		CSS.supports("color", "color-mix(in srgb, red 50%, transparent)") &&
		(CSS.supports("background-clip", "text") || CSS.supports("-webkit-background-clip", "text"))

	return revealSupported
}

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
	/** Mesures des copies placées dans les calques. */
	measure: () => void
	/** Écritures de style (positions) et calcul des animations. */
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

/** Un mot (ou un bout de mot, par ligne) mesuré dans le texte réel. */
interface Piece {
	text: string
	/** Longueur du premier graphème : sert à mesurer l'origine de la même façon avant et après. */
	head: number
	/** Bornes dans le nœud de texte d'origine. */
	start: number
	end: number
	/** Boîte mesurée du texte réel (viewport). */
	x: number
	y: number
	w: number
	h: number
}

interface Word extends Piece {
	source: Text
	/** Instant (s, relatif au début du bloc) où le front de la vague atteint le début / la fin du mot. */
	t0: number
	t1: number
}

/** Transformation de la mise en page vers le viewport induite par les ancêtres (échelle, rotation, inclinaison). */
interface Linear {
	a: number
	b: number
	c: number
	d: number
}

const IDENTITY: Linear = { a: 1, b: 0, c: 0, d: 1 }

/** Élément du calque qui doit recouvrir exactement une zone du texte réel. */
interface Anchor {
	/** Élément qui contient le texte réel : le calque y est ajouté pour hériter exactement de ses styles. */
	parent: HTMLElement
	el: HTMLSpanElement
	/** Nœud de texte de la copie, mesuré comme l'original. */
	ghost: Text
	head: number
	/** Position du premier graphème du texte réel (viewport). */
	x: number
	y: number
	/** Décalage (px de mise en page) à appliquer à la copie pour qu'elle recouvre exactement le texte réel. */
	dx: number
	dy: number
	linear: Linear
}

/** Une ligne de texte : l'unité de la vague. */
interface Fragment {
	words: Word[]
	/** Largeur mesurée de la ligne dans le viewport (px), avant correction des transformations. */
	rawLength: number
	/** Échelle de la mise en page vers le viewport (1 sans transformation). */
	scale: number
	/** Largeur de la ligne et de la vague (px de mise en page). */
	length: number
	band: number
	rtl: boolean
	base: string
	fontSize: number
	line: Anchor
	/** Copie qui porte les décorations de texte et les ombres, dévoilée juste derrière le front de la vague. */
	deco?: Anchor
}

interface Decoration {
	line: string
	props: ReadonlyArray<readonly [string, string]>
}

interface TextStyle {
	color: string
	fontSize: number
	rtl: boolean
	/** Valeur calculée de `text-shadow` (`none` si absente). */
	shadow: string
	decorations: Decoration[]
}

interface Track {
	el: HTMLElement
	keyframes: Keyframe[]
	/** Durée et délai (s). */
	duration: number
	delay: number
}

interface TextBlock {
	/** Élément dont le texte est mesuré. */
	root: HTMLElement
	/** Sous-arbres de `root` dont le texte appartient à un autre bloc. */
	exclude: HTMLElement[]
}

interface Layer {
	/** Élément qui contient le texte réel. */
	parent: HTMLElement
	el: HTMLSpanElement
	/** Repères aux positions (0,0), (100,0) et (0,100) de la mise en page : leur mesure donne la transformation des ancêtres. */
	probes: readonly [HTMLSpanElement, HTMLSpanElement, HTMLSpanElement]
}

interface SplitPlan {
	block: TextBlock
	offset: number
	fragments: Fragment[]
	anchors: Anchor[]
	layers: Layer[]
	tracks: Track[]
}

interface RevealTiming {
	/** Instant (s) où le premier bloc commence à se révéler. */
	start: number
	/** Instant (s) où le front de la vague a traversé le dernier mot. */
	sweepEnd: number
}

const NO_DELAY: RevealTiming = { start: 0, sweepEnd: 0 }

function createTextWalker(scope: HTMLElement, owner: HTMLElement, exclude: HTMLElement[]) {
	return document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
		acceptNode: (node) => {
			const parent = node.parentElement
			if (!parent || !HAS_TEXT.test(node.nodeValue ?? "")) return NodeFilter.FILTER_REJECT
			if (parent.closest(SKIPPED_PARENTS) || parent.closest(REVEAL_SELECTOR) !== owner) {
				return NodeFilter.FILTER_REJECT
			}

			const follower = parent.closest(FOLLOW_SELECTOR)
			if (follower && follower !== owner && owner.contains(follower)) {
				return NodeFilter.FILTER_REJECT
			}

			return exclude.some((block) => block.contains(node))
				? NodeFilter.FILTER_REJECT
				: NodeFilter.FILTER_ACCEPT
		},
	})
}

function getTextBlocks(el: HTMLElement): TextBlock[] {
	const candidates = Array.from(el.querySelectorAll<HTMLElement>(BLOCK_SELECTOR)).filter(
		(block) => block.closest(REVEAL_SELECTOR) === el
	)
	const marked = candidates.filter(
		(block) => !candidates.some((other) => other !== block && other.contains(block))
	)

	if (marked.length) {
		const blocks: TextBlock[] = marked.map((root) => ({ root, exclude: [] }))
		const leftover = createTextWalker(el, el, marked).nextNode()
		if (!leftover) return blocks

		const first = marked[0]
		const rest: TextBlock = { root: el, exclude: marked }
		const leadsBlocks =
			first && leftover.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING

		return leadsBlocks ? [rest, ...blocks] : [...blocks, rest]
	}

	const whole: TextBlock = { root: el, exclude: [] }

	const hasOwnText = Array.from(el.childNodes).some(
		(node) => node.nodeType === Node.TEXT_NODE && HAS_TEXT.test(node.nodeValue ?? "")
	)
	if (hasOwnText) return [whole]

	const children = Array.from(el.children).filter(
		(child): child is HTMLElement =>
			child instanceof HTMLElement &&
			!child.hasAttribute("data-text-reveal") &&
			createTextWalker(child, el, []).nextNode() !== null
	)
	return children.length > 1 ? children.map((root) => ({ root, exclude: [] })) : [whole]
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

function createProbe(x: number, y: number): HTMLSpanElement {
	const probe = createSpan(PROBE_CLASS)
	probe.style.left = `${x}px`
	probe.style.top = `${y}px`
	return probe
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

function sameLinePieces(a: Piece, b: Piece) {
	return Math.abs(a.y - b.y) < Math.max(a.h, b.h) / 2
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
		const left = Math.min(firstBox.left, lastBox.left)
		const right = Math.max(firstBox.right, lastBox.right)

		return [
			{
				text: token,
				head: first.length,
				start: offset,
				end,
				x: firstBox.left,
				y: firstBox.top,
				w: right - left,
				h: firstBox.height,
			},
		]
	}

	const pieces: Piece[] = []
	let current: Piece | undefined
	let currentBox: DOMRect | undefined
	let lo = 0
	let hi = 0
	let cursor = offset

	for (const glyph of glyphs) {
		const box = boxOf(range, node, cursor, cursor + glyph.length)
		const start = cursor
		cursor += glyph.length

		if (!isRendered(box)) {
			if (current) {
				current.text += glyph
				current.end = cursor
			}
			continue
		}

		if (!current || !currentBox || !sameLine(currentBox, box)) {
			current = {
				text: glyph,
				head: glyph.length,
				start,
				end: cursor,
				x: box.left,
				y: box.top,
				w: box.width,
				h: box.height,
			}
			currentBox = box
			lo = box.left
			hi = box.right
			pieces.push(current)
		} else {
			current.text += glyph
			current.end = cursor
			lo = Math.min(lo, box.left)
			hi = Math.max(hi, box.right)
			current.w = hi - lo
		}
	}
	return pieces
}

function stopsPropagation(style: CSSStyleDeclaration) {
	const float = style.getPropertyValue("float")

	return (
		ATOMIC_DISPLAY.test(style.display) ||
		style.position === "absolute" ||
		style.position === "fixed" ||
		(float !== "" && float !== "none")
	)
}

function describeDecoration(style: CSSStyleDeclaration): Decoration {
	return {
		line: style.getPropertyValue("text-decoration-line"),
		props: DECORATION_PROPS.map((prop) => [prop, style.getPropertyValue(prop)] as const),
	}
}

function decorationsOf(parent: HTMLElement, root: HTMLElement): Decoration[] {
	const chain: Decoration[] = []

	for (let node: HTMLElement | null = parent; node; node = node.parentElement) {
		const style = getComputedStyle(node)

		if (style.getPropertyValue("text-decoration-line") !== "none") {
			chain.unshift(describeDecoration(style))
		}
		if (node === root || stopsPropagation(style)) break
	}
	return chain
}

function readTextStyle(
	parent: HTMLElement,
	root: HTMLElement,
	cache: Map<HTMLElement, TextStyle>
): TextStyle {
	const cached = cache.get(parent)
	if (cached) return cached

	const style = getComputedStyle(parent)
	const result: TextStyle = {
		color: style.color,
		fontSize: Number.parseFloat(style.fontSize) || 16,
		rtl: style.direction === "rtl",
		shadow: style.textShadow || "none",
		decorations: decorationsOf(parent, root),
	}

	cache.set(parent, result)
	return result
}

function wipeClip(hidden: string, left = "-1em") {
	return `inset(-1em ${hidden} -1em ${left})`
}

function smoothstep(t: number) {
	return t * t * (3 - 2 * t)
}

function accentShare(t: number) {
	const progress = Math.min(1, t / (1 - ACCENT_HOLD))
	return smoothstep(progress) ** ACCENT_LINGER
}

function buildGradient(accent: string, base: string, pad: number, length: number, band: number) {
	const bandStart = pad + length
	const appearLength = band * BAND_APPEAR_SHARE
	const relaxLength = band - appearLength
	const appearStart = bandStart + relaxLength
	const total = bandStart + band + length + pad

	const stops = [`${base} 0px`, `${base} ${bandStart.toFixed(2)}px`]

	for (let k = 1; k <= RAMP_STEPS; k++) {
		const t = k / RAMP_STEPS
		const share = (accentShare(t) * 100).toFixed(2)
		const at = (bandStart + t * relaxLength).toFixed(2)

		stops.push(`color-mix(in srgb, ${accent} ${share}%, ${base}) ${at}px`)
	}

	for (let k = 1; k <= RAMP_STEPS; k++) {
		const t = k / RAMP_STEPS
		const share = ((1 - smoothstep(t)) * 100).toFixed(2)
		const at = (appearStart + t * appearLength).toFixed(2)

		stops.push(`color-mix(in srgb, ${accent} ${share}%, transparent) ${at}px`)
	}

	stops.push(`transparent ${total.toFixed(2)}px`)

	return { image: `linear-gradient(90deg, ${stops.join(", ")})`, size: total }
}

function createDecoration(text: string, decorations: Decoration[], shadow: string) {
	const el = createSpan(DECO_CLASS)
	const holders: HTMLElement[] = [el]
	let holder: HTMLElement = el

	for (const { line, props } of decorations) {
		const wrapper = document.createElement("span")

		wrapper.style.setProperty("text-decoration-line", line, "important")
		for (const [prop, value] of props) if (value) wrapper.style.setProperty(prop, value)

		holder.append(wrapper)
		holders.push(wrapper)
		holder = wrapper
	}

	if (shadow !== "none") {
		for (const target of holders) target.style.setProperty("text-shadow", shadow, "important")
	}

	const ghost = document.createTextNode(text)
	holder.append(ghost)
	return { el, ghost }
}

function anchorOf(first: Word, parent: HTMLElement, el: HTMLSpanElement, ghost: Text): Anchor {
	return {
		parent,
		el,
		ghost,
		head: first.head,
		x: first.x,
		y: first.y,
		dx: 0,
		dy: 0,
		linear: IDENTITY,
	}
}

function createFragment(words: Word[], parent: HTMLElement, style: TextStyle): Fragment | undefined {
	const first = words[0]
	const last = words.at(-1)
	if (!first || !last) return undefined

	const text = (first.source.nodeValue ?? "")
		.slice(first.start, last.end)
		.replace(COLLAPSIBLE_SPACES, " ")

	let lo = Infinity
	let hi = -Infinity
	for (const word of words) {
		lo = Math.min(lo, word.x)
		hi = Math.max(hi, word.x + word.w)
	}

	const lineEl = createSpan(LINE_CLASS, text)
	lineEl.style.padding = `${style.fontSize * BAND_PAD_EM}px`

	if (style.rtl) {
		lineEl.style.opacity = "0"
		lineEl.style.setProperty("-webkit-text-fill-color", "currentcolor")
	}

	const fragment: Fragment = {
		words,
		rawLength: Math.max(hi - lo, 1),
		scale: 1,
		length: 1,
		band: 1,
		rtl: style.rtl,
		base: style.color,
		fontSize: style.fontSize,
		line: anchorOf(first, parent, lineEl, lineEl.firstChild as Text),
	}

	if (style.decorations.length || style.shadow !== "none") {
		const made = createDecoration(text, style.decorations, style.shadow)

		if (style.rtl) made.el.style.opacity = "0"
		else made.el.style.clipPath = wipeClip("100%", "0")

		fragment.deco = anchorOf(first, parent, made.el, made.ghost)
	}

	return fragment
}

function buildFragments(words: Word[], parent: HTMLElement, style: TextStyle): Fragment[] {
	const fragments: Fragment[] = []
	let group: Word[] = []

	const flush = () => {
		const fragment = createFragment(group, parent, style)
		if (fragment) fragments.push(fragment)
		group = []
	}

	for (const word of words) {
		const previous = group.at(-1)
		if (previous && !sameLinePieces(previous, word)) flush()
		group.push(word)
	}
	flush()

	return fragments
}

function measureFragments(block: TextBlock, root: HTMLElement): Fragment[] {
	const fragments: Fragment[] = []
	const range = document.createRange()
	const styles = new Map<HTMLElement, TextStyle>()
	const walker = createTextWalker(block.root, root, block.exclude)

	for (let node = walker.nextNode(); node; node = walker.nextNode()) {
		const source = node as Text
		const parent = source.parentElement
		if (!parent) continue

		const words: Word[] = []
		let offset = 0

		for (const token of (source.nodeValue ?? "").split(WHITESPACE_RUN)) {
			if (token && !WHITESPACE_ONLY.test(token)) {
				for (const piece of measureWord(range, source, offset, token)) {
					words.push({ ...piece, source, t0: 0, t1: 0 })
				}
			}
			offset += token.length
		}

		if (!words.length) continue
		fragments.push(...buildFragments(words, parent, readTextStyle(parent, root, styles)))
	}

	return fragments
}

function mountLayers(anchors: Anchor[]): Layer[] {
	const layers = new Map<HTMLElement, Layer>()

	for (const anchor of anchors) {
		let layer = layers.get(anchor.parent)

		if (!layer) {
			const el = createSpan(LAYER_CLASS)
			const probes = [
				createProbe(0, 0),
				createProbe(PROBE_SPAN, 0),
				createProbe(0, PROBE_SPAN),
			] as const

			el.setAttribute("aria-hidden", "true")
			el.append(...probes)

			layer = { parent: anchor.parent, el, probes }
			layers.set(anchor.parent, layer)
		}

		layer.el.append(anchor.el)
	}

	for (const layer of layers.values()) layer.parent.append(layer.el)
	return Array.from(layers.values())
}

function purgeLayers(el: HTMLElement) {
	for (const layer of el.querySelectorAll(`.${LAYER_CLASS}`)) layer.remove()
}

function readLinear([origin, right, down]: Layer["probes"]): Linear {
	const p0 = origin.getBoundingClientRect()
	const p1 = right.getBoundingClientRect()
	const p2 = down.getBoundingClientRect()

	const linear: Linear = {
		a: (p1.left - p0.left) / PROBE_SPAN,
		b: (p1.top - p0.top) / PROBE_SPAN,
		c: (p2.left - p0.left) / PROBE_SPAN,
		d: (p2.top - p0.top) / PROBE_SPAN,
	}

	const flat = Math.abs(linear.a * linear.d - linear.b * linear.c) < LINEAR_EPSILON
	const identity =
		Math.abs(linear.a - 1) < LINEAR_EPSILON &&
		Math.abs(linear.b) < LINEAR_EPSILON &&
		Math.abs(linear.c) < LINEAR_EPSILON &&
		Math.abs(linear.d - 1) < LINEAR_EPSILON

	return flat || identity ? IDENTITY : linear
}

function toLayout({ a, b, c, d }: Linear, x: number, y: number): readonly [number, number] {
	const det = a * d - b * c
	return [(d * x - c * y) / det, (a * y - b * x) / det]
}

function snapToLayoutUnit(value: number) {
	return Math.round(value * LAYOUT_UNIT) / LAYOUT_UNIT
}

function scaleOf({ a, b }: Linear) {
	return Math.hypot(a, b)
}

function measureOffsets(anchors: Anchor[], layers: Layer[]) {
	const range = document.createRange()
	const linears = new Map<HTMLElement, Linear>(
		layers.map((layer) => [layer.parent, readLinear(layer.probes)] as const)
	)

	for (const anchor of anchors) {
		const linear = linears.get(anchor.parent) ?? IDENTITY
		const box = boxOf(range, anchor.ghost, 0, anchor.head)
		const [dx, dy] = toLayout(linear, anchor.x - box.left, anchor.y - box.top)

		anchor.linear = linear
		anchor.dx = snapToLayoutUnit(dx)
		anchor.dy = snapToLayoutUnit(dy)
	}
}

function applyOffsets(anchors: Anchor[]) {
	for (const anchor of anchors) {
		anchor.el.style.left = `${anchor.dx}px`
		anchor.el.style.top = `${anchor.dy}px`
	}
}

function dropProbes(layers: Layer[]) {
	for (const layer of layers) for (const probe of layer.probes) probe.remove()
}

function groupLines(fragments: Fragment[]): Fragment[][] {
	const lines: Fragment[][] = []
	let anchor: Word | undefined

	for (const fragment of fragments) {
		const first = fragment.words[0]
		if (!first) continue

		const current = lines.at(-1)

		if (current && anchor && sameLinePieces(anchor, first)) {
			current.push(fragment)
		} else {
			lines.push([fragment])
			anchor = first
		}
	}

	return lines
}

function lineExtent(line: Fragment[]) {
	let lo = Infinity
	let hi = -Infinity

	for (const { words } of line) {
		for (const word of words) {
			lo = Math.min(lo, word.x)
			hi = Math.max(hi, word.x + word.w)
		}
	}

	return Math.max(hi - lo, 1)
}

function finalizeFragment(fragment: Fragment, accent: string, lineRawLength: number) {
	fragment.scale = scaleOf(fragment.line.linear)
	fragment.length = Math.max(fragment.rawLength / fragment.scale, 1)
	fragment.band = Math.max(
		1,
		Math.min(fragment.fontSize * BAND_EM, (lineRawLength / fragment.scale) * BAND_MAX_SHARE)
	)

	if (fragment.rtl) return

	const gradient = buildGradient(
		accent,
		fragment.base,
		fragment.fontSize * BAND_PAD_EM,
		fragment.length,
		fragment.band
	)
	const { style } = fragment.line.el

	style.backgroundImage = gradient.image
	style.backgroundSize = `${gradient.size.toFixed(2)}px 100%`
	style.backgroundPositionX = `${(-(fragment.length + fragment.band)).toFixed(2)}px`
}

interface ScheduleOptions {
	speed: number
	jitter: number
}

function scheduleWords(words: Word[], { speed, jitter }: ScheduleOptions) {
	if (!words.length) return

	let chars = 0
	let pauses = 0
	for (const word of words) {
		chars += word.text.length
		if (PUNCT_END.test(word.text)) pauses++
	}

	const units = chars + words.length * WORD_GAP + pauses * PUNCT_GAP
	const step = Math.min(1 / speed, MAX_TOTAL / units)

	const meanWeight = 1 + TAIL_SLOWDOWN / 3

	let time = 0
	let noise = 0
	let done = 0

	for (const word of words) {
		const progress = chars > 0 ? done / chars : 0
		const weight = (1 + TAIL_SLOWDOWN * progress ** 2) / meanWeight

		noise = noise * 0.65 + (Math.random() * 2 - 1) * 0.35
		const pace = Math.max(0.25, 1 + noise * jitter * 2)

		word.t0 = time
		word.t1 = time + word.text.length * step * weight * pace

		time = word.t1 + step * WORD_GAP
		if (PUNCT_END.test(word.text)) time += step * PUNCT_GAP

		done += word.text.length
	}

	const end = words.at(-1)?.t1 ?? 0
	if (end <= 0) return

	const floor = Math.min(MIN_SWEEP * (DEFAULT_SPEED / speed), MAX_TOTAL)
	const scale = Math.min(MAX_TOTAL, Math.max(floor, end)) / end

	for (const word of words) {
		word.t0 *= scale
		word.t1 *= scale
	}
}

function enforceMinSweeps(lines: Fragment[][]) {
	let shift = 0

	for (const line of lines) {
		const words = line.flatMap((fragment) => fragment.words)
		const first = words[0]
		const last = words.at(-1)
		if (!first || !last) continue

		const origin = first.t0
		const span = last.t1 - origin
		const factor = span > 0 && span < MIN_LINE_SWEEP ? MIN_LINE_SWEEP / span : 1

		for (const word of words) {
			word.t0 = origin + (word.t0 - origin) * factor + shift
			word.t1 = origin + (word.t1 - origin) * factor + shift
		}

		shift += span * (factor - 1)
	}
}

function buildTracks(fragment: Fragment, delay: number, closing: boolean): Track[] {
	const { words, length, band, scale, rtl, line, deco } = fragment
	const first = words[0]
	const last = words.at(-1)
	if (!first || !last) return []

	const span = last.t1 - first.t0
	const velocity = span > 0.001 ? length / span : Number.POSITIVE_INFINITY
	const glide = band / velocity
	const tail = closing ? Math.min(TAIL_MAX, Math.max(TAIL_MIN, glide)) : Math.min(TAIL_MAX, glide)
	const duration = Math.max(last.t1 + tail, 0.001)
	const at = (t: number) => Math.min(1, Math.max(0, t / duration))

	if (rtl) {
		const fade: Keyframe[] = [
			{ offset: 0, opacity: 0 },
			{ offset: at(first.t0), opacity: 0 },
			{ offset: at(last.t1), opacity: 1 },
			{ offset: 1, opacity: 1 },
		]
		const tracks: Track[] = [{ el: line.el, keyframes: fade, duration, delay }]

		if (deco) tracks.push({ el: deco.el, keyframes: fade, duration, delay })
		return tracks
	}

	const points: Array<readonly [number, number]> = [
		[0, 0],
		[first.t0, 0],
	]
	let reach = 0

	for (const word of words) {
		const start = Math.max(reach, (word.x - first.x) / scale)
		reach = Math.max(start, start + word.w / scale)

		points.push([word.t0, start], [word.t1, reach])
	}
	points.push([duration, length + band])

	const lineFrames: Keyframe[] = points.map(([t, front]) => ({
		offset: at(t),
		backgroundPositionX: `${(front - length - band).toFixed(2)}px`,
	}))

	const tracks: Track[] = [{ el: line.el, keyframes: lineFrames, duration, delay }]

	if (deco) {
		const lead = band * BAND_APPEAR_SHARE

		const decoFrames: Keyframe[] = points.map(([t, front], i) => {
			const share = Math.min(1, Math.max(0, (front - lead) / length))
			const open = i === points.length - 1
			const hidden = open ? "-1em" : `${((1 - share) * 100).toFixed(3)}%`
			const left = open || share > 0 ? "-1em" : "0"

			return { offset: at(t), clipPath: wipeClip(hidden, left) }
		})

		tracks.push({ el: deco.el, keyframes: decoFrames, duration, delay })
	}

	return tracks
}

function startTrack({ el, keyframes, duration, delay }: Track): Animation {
	return el.animate(keyframes, {
		duration: duration * 1000,
		delay: delay * 1000,
		easing: "linear",
		fill: "both",
	})
}

function ownerOf(follower: PopTarget): HTMLElement | null {
	const enclosing = follower.parentElement?.closest<HTMLElement>(REVEAL_SELECTOR)
	if (enclosing) return enclosing

	for (let branch: Element = follower; branch.parentElement; branch = branch.parentElement) {
		const level: Element = branch.parentElement
		const owners = Array.from(level.children).filter(
			(child): child is HTMLElement =>
				child instanceof HTMLElement &&
				child !== branch &&
				child.hasAttribute("data-text-reveal")
		)
		if (!owners.length) continue

		const preceding = owners.filter(
			(owner) => owner.compareDocumentPosition(branch) & Node.DOCUMENT_POSITION_FOLLOWING
		)
		return preceding.at(-1) ?? owners[0] ?? null
	}

	return null
}

function claimFollowers(el: HTMLElement): PopTarget[] {
	const claimed: PopTarget[] = []

	for (const candidate of (el.parentElement ?? el).querySelectorAll(FOLLOW_SELECTOR)) {
		if (!(candidate instanceof HTMLElement || candidate instanceof SVGElement)) continue
		if (getPopState(candidate) || ownerOf(candidate) !== el) continue

		setPopState(candidate, "pending")
		claimed.push(candidate)
	}

	return claimed
}

function settleFollowers(followers: PopTarget[]) {
	for (const follower of followers) {
		if (getPopState(follower) === "pending") setPopState(follower, "done")
	}
}

function followMoment(el: HTMLElement, follower: PopTarget): FollowMoment {
	const declared = follower.getAttribute(FOLLOW_ATTR)
	if (declared === "start" || declared === "end") return declared

	const reference = createTextWalker(el, el, []).nextNode() ?? el

	return reference.compareDocumentPosition(follower) & Node.DOCUMENT_POSITION_PRECEDING
		? "start"
		: "end"
}

function startFollowers(
	el: HTMLElement,
	followers: PopTarget[],
	timing: RevealTiming
): PopHandle[] {
	const counts: Record<FollowMoment, number> = { start: 0, end: 0 }
	const handles: PopHandle[] = []

	for (const follower of followers) {
		if (getPopState(follower) !== "pending") continue

		const moment = followMoment(el, follower)
		const anchor =
			moment === "start" ? timing.start : Math.max(timing.start, timing.sweepEnd - FOLLOW_LEAD)

		handles.push(runPop(follower, anchor + counts[moment] * FOLLOW_STAGGER))
		counts[moment] += 1
	}

	return handles
}

function rushFollowers(handles: PopHandle[]) {
	for (const handle of handles) handle.rush()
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
	if (binding.value?.disabled) return

	el.style.opacity = "0"
	if (el.dataset.textReveal !== "done") setPhase(el, "pending")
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
		const followersOf = new WeakMap<HTMLElement, PopTarget[]>()

		useHead({
			style: [
				{ key: "pop", textContent: POP_CSS },
				{ key: "text-reveal", textContent: REVEAL_CSS },
			],
		})

		async function initReveal(
			el: HTMLElement,
			options: TextRevealOptions,
			followers: PopTarget[],
			signal: AbortSignal
		) {
			const {
				speed = DEFAULT_SPEED,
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
			const blocks: TextBlock[] = singlePhrase
				? [{ root: el, exclude: [] }]
				: getTextBlocks(el)

			const plans: SplitPlan[] = blocks.map((block, i) => ({
				block,
				offset: baseDelay + i * childStagger,
				fragments: [],
				anchors: [],
				layers: [],
				tracks: [],
			}))

			let accent = ""
			let maxEnd = 0
			let sweepEnd = baseDelay
			let followerHandles: PopHandle[] | undefined

			const removeLayers = () => {
				for (const plan of plans) for (const layer of plan.layers) layer.el.remove()
			}

			const runFollowers = (timing: RevealTiming) =>
				(followerHandles ??= startFollowers(el, followers, timing))

			const ok = await runSplit(
				{
					read() {
						accent = resolveAccent(theme)

						for (const plan of plans) {
							plan.fragments = measureFragments(plan.block, el)

							plan.anchors = [
								...plan.fragments.flatMap((fragment) => (fragment.deco ? [fragment.deco] : [])),
								...plan.fragments.map((fragment) => fragment.line),
							]
						}
					},

					write() {
						for (const plan of plans) plan.layers = mountLayers(plan.anchors)
					},

					measure() {
						for (const plan of plans) measureOffsets(plan.anchors, plan.layers)
					},

					apply() {
						for (const plan of plans) {
							applyOffsets(plan.anchors)
							dropProbes(plan.layers)

							const lines = groupLines(plan.fragments)

							for (const line of lines) {
								const extent = lineExtent(line)
								for (const fragment of line) finalizeFragment(fragment, accent, extent)
							}

							const words = plan.fragments.flatMap((fragment) => fragment.words)

							scheduleWords(words, { speed, jitter })
							enforceMinSweeps(lines)

							for (const word of words) sweepEnd = Math.max(sweepEnd, plan.offset + word.t1)

							const lastIndex = plan.fragments.length - 1

							plan.tracks = plan.fragments.flatMap((fragment, i) =>
								buildTracks(fragment, plan.offset, i === lastIndex)
							)

							for (const track of plan.tracks) {
								maxEnd = Math.max(maxEnd, track.delay + track.duration)
							}
						}
					},
				},
				signal
			)

			if (signal.aborted) return

			const tracks = plans.flatMap((plan) => plan.tracks)

			if (!ok || !tracks.length) {
				removeLayers()
				showImmediately(el)
				runFollowers({ start: baseDelay, sweepEnd: baseDelay })
				return
			}

			const life = new AbortController()
			signal.addEventListener("abort", () => life.abort(), { once: true })

			const finish = () => {
				if (el.dataset.textReveal === "done") return

				life.abort()
				removeLayers()
				setPhase(el, "done")
				rushFollowers(runFollowers(NO_DELAY))
			}

			setPhase(el, "idle")
			el.style.opacity = "1"

			watchChanges(el, finish, life.signal)

			const play = () => {
				if (life.signal.aborted || el.dataset.textReveal !== "idle") return

				setPhase(el, "playing")

				let animations: Animation[]

				try {
					runFollowers({ start: baseDelay, sweepEnd })
					animations = tracks.map(startTrack)
				} catch (error) {
					console.error("[text-reveal]", error)
					finish()
					return
				}

				void Promise.allSettled(animations.map((animation) => animation.finished)).then(
					() => finish()
				)

				const timer = window.setTimeout(finish, maxEnd * 1000 + FINISH_MARGIN_MS)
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
				return binding.value?.disabled
					? {}
					: { style: { opacity: 0 }, "data-text-reveal": "pending" }
			},

			created: hide,
			beforeMount: hide,

			mounted(el, binding) {
				if (binding.value?.disabled || controllers.has(el)) return

				const followers = claimFollowers(el)
				followersOf.set(el, followers)

				if (
					!canReveal() ||
					window.matchMedia("(prefers-reduced-motion: reduce)").matches
				) {
					showImmediately(el)
					settleFollowers(followers)
					return
				}

				const controller = new AbortController()
				controllers.set(el, controller)

				initReveal(el, binding.value ?? {}, followers, controller.signal).catch((error) => {
					console.error("[text-reveal]", error)
					if (controller.signal.aborted) return

					purgeLayers(el)
					showImmediately(el)
					settleFollowers(followers)
				})
			},

			unmounted(el) {
				controllers.get(el)?.abort()
				controllers.delete(el)

				settleFollowers(followersOf.get(el) ?? [])
				followersOf.delete(el)
			},
		}

		nuxtApp.vueApp.directive("text-reveal", textReveal)
	},
})
import {
	BLOCK_SELECTOR,
	FOLLOW_SELECTOR,
	HAS_TEXT,
	REVEAL_SELECTOR,
	SKIPPED_PARENTS,
} from "./config"
import type {
	Ancestry,
	Decoration,
	Piece,
	StyleCache,
	TextBlock,
	TextStyle,
	Word,
} from "./types"

const WHITESPACE_RUN = /(\s+)/
const WHITESPACE_ONLY = /^\s+$/
const ATOMIC_DISPLAY = /^inline-(block|flex|grid|table)$/

const DECORATION_PROPS = [
	"text-decoration-style",
	"text-decoration-color",
	"text-decoration-thickness",
	"text-underline-offset",
	"text-underline-position",
	"text-decoration-skip-ink",
] as const

const segmenter =
	typeof Intl !== "undefined" && "Segmenter" in Intl
		? new Intl.Segmenter(undefined, { granularity: "grapheme" })
		: null

export function createTextWalker(
	scope: HTMLElement,
	owner: HTMLElement,
	exclude: HTMLElement[]
) {
	const verdicts = new Map<HTMLElement, boolean>()

	const owns = (parent: HTMLElement) => {
		let verdict = verdicts.get(parent)

		if (verdict === undefined) {
			const follower = parent.closest(FOLLOW_SELECTOR)

			verdict =
				!parent.closest(SKIPPED_PARENTS) &&
				parent.closest(REVEAL_SELECTOR) === owner &&
				!(follower && follower !== owner && owner.contains(follower)) &&
				!exclude.some((block) => block.contains(parent))

			verdicts.set(parent, verdict)
		}

		return verdict
	}

	return document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
		acceptNode: (node) => {
			const parent = node.parentElement

			return parent && HAS_TEXT.test(node.nodeValue ?? "") && owns(parent)
				? NodeFilter.FILTER_ACCEPT
				: NodeFilter.FILTER_REJECT
		},
	})
}

export function wholeBlock(el: HTMLElement): TextBlock {
	return { root: el, exclude: [] }
}

export function getTextBlocks(el: HTMLElement): TextBlock[] {
	const candidates = Array.from(el.querySelectorAll<HTMLElement>(BLOCK_SELECTOR)).filter(
		(block) => block.closest(REVEAL_SELECTOR) === el
	)
	const marked = candidates.filter(
		(block) => !candidates.some((other) => other !== block && other.contains(block))
	)

	if (marked.length) {
		const blocks = marked.map((root): TextBlock => ({ root, exclude: [] }))
		const leftover = createTextWalker(el, el, marked).nextNode()
		if (!leftover) return blocks

		const first = marked[0]
		const rest: TextBlock = { root: el, exclude: marked }
		const leadsBlocks =
			first && leftover.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING

		return leadsBlocks ? [rest, ...blocks] : [...blocks, rest]
	}

	const hasOwnText = Array.from(el.childNodes).some(
		(node) => node.nodeType === Node.TEXT_NODE && HAS_TEXT.test(node.nodeValue ?? "")
	)
	if (hasOwnText) return [wholeBlock(el)]

	const children = Array.from(el.children).filter(
		(child): child is HTMLElement =>
			child instanceof HTMLElement &&
			!child.hasAttribute("data-text-reveal") &&
			createTextWalker(child, el, []).nextNode() !== null
	)

	return children.length > 1 ? children.map(wholeBlock) : [wholeBlock(el)]
}

function graphemes(word: string): string[] {
	return segmenter
		? Array.from(segmenter.segment(word), (part) => part.segment)
		: Array.from(word)
}

export function boxOf(range: Range, node: Text, start: number, end: number): DOMRect {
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

export function sameLinePieces(a: Piece, b: Piece) {
	return Math.abs(a.y - b.y) < Math.max(a.h, b.h) / 2
}

function measureWord(range: Range, node: Text, offset: number, token: string): Piece[] {
	const glyphs = graphemes(token)
	const first = glyphs[0] ?? ""
	const last = glyphs.at(-1) ?? first
	const end = offset + token.length

	const firstBox = boxOf(range, node, offset, offset + first.length)
	if (!isRendered(firstBox)) return []

	const lastBox =
		glyphs.length > 1 ? boxOf(range, node, end - last.length, end) : firstBox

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

export function measureTextNode(range: Range, source: Text): Word[] {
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

	return words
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

function ancestryOf(node: HTMLElement, cache: StyleCache): Ancestry {
	let entry = cache.ancestry.get(node)

	if (!entry) {
		const style = getComputedStyle(node)

		entry = {
			style,
			decoration:
				style.getPropertyValue("text-decoration-line") !== "none"
					? describeDecoration(style)
					: null,
			stops: stopsPropagation(style),
		}
		cache.ancestry.set(node, entry)
	}

	return entry
}

function decorationsOf(
	parent: HTMLElement,
	root: HTMLElement,
	cache: StyleCache
): Decoration[] {
	const chain: Decoration[] = []

	for (let node: HTMLElement | null = parent; node; node = node.parentElement) {
		const { decoration, stops } = ancestryOf(node, cache)

		if (decoration) chain.unshift(decoration)
		if (node === root || stops) break
	}

	return chain
}

export function createStyleCache(): StyleCache {
	return { styles: new Map(), ancestry: new Map() }
}

export function readTextStyle(
	parent: HTMLElement,
	root: HTMLElement,
	cache: StyleCache
): TextStyle {
	const cached = cache.styles.get(parent)
	if (cached) return cached

	const { style } = ancestryOf(parent, cache)
	const result: TextStyle = {
		color: style.color,
		fontSize: Number.parseFloat(style.fontSize) || 16,
		rtl: style.direction === "rtl",
		shadow: style.textShadow || "none",
		decorations: decorationsOf(parent, root, cache),
	}

	cache.styles.set(parent, result)
	return result
}

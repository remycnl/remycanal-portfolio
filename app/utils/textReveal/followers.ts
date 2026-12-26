import {
	FOLLOW_ATTR,
	getPopState,
	runPop,
	setPopState,
	type PopHandle,
	type PopTarget,
} from "@/utils/pop"
import { FOLLOW_SELECTOR, REVEAL_SELECTOR } from "./config"
import { createTextWalker } from "./text"
import type { FollowMoment, RevealTiming } from "./types"

const FOLLOW_LEAD = 0.2
const FOLLOW_STAGGER = 0.08

function ownerOf(follower: PopTarget): HTMLElement | null {
	const enclosing = follower.parentElement?.closest<HTMLElement>(REVEAL_SELECTOR)
	if (enclosing) return enclosing

	for (
		let branch: Element = follower;
		branch.parentElement;
		branch = branch.parentElement
	) {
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

let documentFollowers: Element[] | undefined

function followerCandidates(scope: Element): Iterable<Element> {
	if (!scope.isConnected) return scope.querySelectorAll(FOLLOW_SELECTOR)

	if (!documentFollowers) {
		documentFollowers = Array.from(document.querySelectorAll(FOLLOW_SELECTOR))
		queueMicrotask(() => {
			documentFollowers = undefined
		})
	}

	return documentFollowers.filter(
		(candidate) => candidate !== scope && scope.contains(candidate)
	)
}

export function claimFollowers(el: HTMLElement): PopTarget[] {
	const claimed: PopTarget[] = []

	for (const candidate of followerCandidates(el.parentElement ?? el)) {
		if (!(candidate instanceof HTMLElement || candidate instanceof SVGElement)) continue
		if (getPopState(candidate) || ownerOf(candidate) !== el) continue

		setPopState(candidate, "pending")
		claimed.push(candidate)
	}

	return claimed
}

export function settleFollowers(followers: PopTarget[]) {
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

export function startFollowers(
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
			moment === "start"
				? timing.start
				: Math.max(timing.start, timing.sweepEnd - FOLLOW_LEAD)

		handles.push(runPop(follower, anchor + counts[moment] * FOLLOW_STAGGER))
		counts[moment] += 1
	}

	return handles
}

export function rushFollowers(handles: PopHandle[]) {
	for (const handle of handles) handle.rush()
}

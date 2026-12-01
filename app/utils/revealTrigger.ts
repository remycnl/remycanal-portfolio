import type { ScrollTriggerInstance } from "@/composables/useGsap"

const FAST_SCROLL = 900
const FAST_LEAD = 140

function getStartOffset(): number {
	const { innerWidth: w, innerHeight: h } = window
	const ratio = w < 640 ? 0.12 : w < 1024 ? 0.16 : 0.2
	return Math.round(Math.min(Math.max(h * ratio, 100), 320))
}

export function createRevealTrigger(
	ScrollTrigger: ScrollTriggerInstance,
	el: HTMLElement,
	onReveal: () => void,
	start?: string
): () => void {
	const triggers: Array<{ kill: () => void }> = []
	let done = false

	const kill = () => {
		for (const trigger of triggers) trigger.kill()
		triggers.length = 0
	}

	const reveal = () => {
		if (done) return
		done = true
		kill()
		onReveal()
	}

	triggers.push(
		ScrollTrigger.create({
			trigger: el,
			start: () => start ?? `top bottom-=${getStartOffset()}`,
			once: true,
			onEnter: reveal,
			onLeave: reveal,
		})
	)

	if (!start) {
		triggers.push(
			ScrollTrigger.create({
				trigger: el,
				start: () => `top bottom-=${Math.max(getStartOffset() - FAST_LEAD, 40)}`,
				once: true,
				onEnter: (self) => {
					if (Math.abs(self.getVelocity()) > FAST_SCROLL) reveal()
				},
			})
		)
	}

	if (done) kill()

	return kill
}

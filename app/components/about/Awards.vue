<template>
	<section class="py-section bg-black text-white">
		<div ref="list" class="relative">
			<!--
				Deux calques identiques : le calque "base" (texte blanc) et le calque "clone" (fond lime, texte noir).
				Le clone est rogné avec un clip-path pour ne montrer que la bande survolée.
			-->
			<ul
				v-for="{ clone } in layers"
				:key="String(clone)"
				:data-layer="clone ? 'clone' : 'base'"
				:aria-hidden="clone || undefined"
				:inert="clone || undefined"
				:style="clone ? { clipPath: 'inset(0 0 100% 0)' } : undefined"
				class="border-b"
				:class="
					clone
						? 'bg-lime pointer-events-none invisible absolute inset-0 border-transparent text-black'
						: 'border-white/20'
				"
			>
				<li
					v-for="award in awards"
					:key="`${award.title}-${award.project}-${award.year}`"
					class="border-t"
					:class="clone ? 'border-transparent' : 'border-white/20'"
				>
					<component
						:is="!clone && award.url ? 'a' : 'div'"
						v-bind="
							!clone && award.url
								? { href: award.url, target: '_blank', rel: 'noopener noreferrer' }
								: undefined
						"
						class="block outline-none"
					>
						<div
							class="px-edge gap-x-edge grid grid-cols-[1fr_auto] items-baseline gap-y-3 py-6 md:grid-cols-[2fr_1fr_auto] md:py-10"
						>
							<span class="flex min-w-0 items-end gap-2 md:gap-3">
								<span class="font-lineal-black text-fit text-[clamp(2rem,6vw,5rem)]">{{
									award.title
								}}</span>
								<span
									v-if="award.organization"
									class="text-fit font-vg5000 shrink-0 text-xs opacity-60 md:text-sm"
									>{{ award.organization }}</span
								>
							</span>
							<span
								class="order-last col-span-2 text-sm opacity-60 md:order-0 md:col-span-1 md:text-base"
								>{{ award.project }}</span
							>
							<span class="text-fit font-vg5000 text-sm tabular-nums md:text-base">{{
								award.year
							}}</span>
						</div>
					</component>
				</li>
			</ul>
		</div>
	</section>
</template>

<script lang="ts" setup>
interface Award {
	title: string
	/** Organisme qui décerne l'award, affiché en petit à côté du titre (ex. "Awwwards") */
	organization?: string
	project: string
	year: string | number
	url?: string
}

defineProps<{
	awards: Award[]
}>()

const layers = [{ clone: false }, { clone: true }]
const list = ref<HTMLElement | null>(null)
const { useGsapContext } = useGsap()

useGsapContext(({ gsap }) => {
	const root = list.value
	if (!root || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return

	const base = root.querySelector<HTMLElement>('[data-layer="base"]')
	const overlay = root.querySelector<HTMLElement>('[data-layer="clone"]')
	if (!base || !overlay) return

	const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
	const ease = "expo.out"

	// Marges (en px) rognées en haut et en bas du calque lime
	const state = { top: 0, bottom: 0 }
	let current: HTMLElement | null = null
	let visible = false

	const apply = () => {
		overlay.style.clipPath = `inset(${state.top}px 0 ${state.bottom}px 0)`
	}

	const measure = (li: HTMLElement) => {
		const rootRect = root.getBoundingClientRect()
		const rect = li.getBoundingClientRect()
		return {
			top: rect.top - rootRect.top,
			bottom: rootRect.bottom - rect.bottom,
			height: rootRect.height,
		}
	}

	const jump = (top: number, bottom: number) => {
		gsap.killTweensOf(state)
		state.top = top
		state.bottom = bottom
		apply()
	}

	// Anime un seul bord du lime. Un nouveau mouvement reprend toujours depuis la position courante
	const move = (
		prop: "top" | "bottom",
		value: number,
		duration: number,
		onComplete?: () => void
	) =>
		gsap.to(state, {
			[prop]: value,
			duration: reduced ? 0 : duration,
			ease,
			overwrite: "auto",
			onUpdate: apply,
			onComplete,
		})

	// Côté de la bande par lequel le curseur entre ou sort : -1 = haut, 1 = bas
	const sideOf = (li: HTMLElement, clientY: number) => {
		const rect = li.getBoundingClientRect()
		return clientY < rect.top + rect.height / 2 ? -1 : 1
	}

	const place = (li: HTMLElement, side = -1) => {
		const { top, bottom, height } = measure(li)
		current = li

		if (!visible) {
			// Apparition : la bande se déplie depuis le bord par lequel arrive le curseur
			visible = true
			if (side < 0) {
				jump(top, height - top)
				overlay.style.visibility = "visible"
				move("bottom", bottom, 0.7)
			} else {
				jump(height - bottom, bottom)
				overlay.style.visibility = "visible"
				move("top", top, 0.7)
			}
			return
		}

		// Déjà visible : la bande glisse vers la nouvelle. Le bord qui mène arrive en premier, l'autre suit
		const down = top > state.top
		move("top", top, down ? 0.75 : 0.5)
		move("bottom", bottom, down ? 0.5 : 0.75)
	}

	const hide = (side = -1) => {
		if (!current) return

		// Disparition : la bande se replie vers le bord par lequel sort le curseur
		const { top, bottom, height } = measure(current)
		current = null

		const done = () => {
			// Si le curseur est revenu sur une bande entre-temps, on ne cache rien
			if (current) return
			overlay.style.visibility = "hidden"
			visible = false
		}

		if (side < 0) move("bottom", height - top, 0.55, done)
		else move("top", height - bottom, 0.55, done)
	}

	const onLeave = (e: PointerEvent) => {
		if (e.pointerType !== "mouse" || !current) return
		hide(sideOf(current, e.clientY))
	}
	base.addEventListener("pointerleave", onLeave)

	const disposers = Array.from(base.children).map((child) => {
		const li = child as HTMLElement

		const onEnter = (e: PointerEvent) => {
			if (e.pointerType === "mouse") place(li, sideOf(li, e.clientY))
		}
		const onFocusIn = (e: FocusEvent) => {
			if ((e.target as HTMLElement).matches(":focus-visible")) place(li)
		}
		const onFocusOut = (e: FocusEvent) => {
			if (!base.contains(e.relatedTarget as Node | null) && !base.matches(":hover"))
				hide()
		}

		li.addEventListener("pointerenter", onEnter)
		li.addEventListener("focusin", onFocusIn)
		li.addEventListener("focusout", onFocusOut)

		return () => {
			li.removeEventListener("pointerenter", onEnter)
			li.removeEventListener("focusin", onFocusIn)
			li.removeEventListener("focusout", onFocusOut)
		}
	})

	// Si la mise en page change pendant qu'une bande est active, le lime se recale
	const observer = new ResizeObserver(() => {
		if (!current) return
		const { top, bottom } = measure(current)
		jump(top, bottom)
	})
	observer.observe(root)

	return () => {
		observer.disconnect()
		base.removeEventListener("pointerleave", onLeave)
		disposers.forEach((dispose) => dispose())
		gsap.killTweensOf(state)
	}
}, list)
</script>

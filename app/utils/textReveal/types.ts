import type { PopTarget } from "@/utils/pop"

export interface RevealSequence {
	/** Résolue quand le reveal peut jouer. Le texte reste masqué (phase `idle`) tant qu'elle ne l'est pas. */
	opened: Promise<void>
}

export interface TextRevealOptions {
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
export type FollowMoment = "start" | "end"

export type Phase = "pending" | "idle" | "playing" | "done"

export interface SplitJob {
	/** Mesures du texte réel (aucune écriture dans le DOM). */
	read: () => void
	/** Ajout des calques hors flux. */
	write: () => void
	/** Mesures des copies placées dans les calques. */
	measure: () => void
	/** Écritures de style (positions) et calcul des animations. */
	apply: () => void
}

export interface SplitSchedule {
	/** Coût estimé du découpage, proportionnel à la quantité de texte. Sert à remplir chaque lot de travail. */
	weight: number
	/** Vrai pour un texte attendu tout de suite : découpé à la prochaine frame. Sinon, pendant les temps morts. */
	urgent: boolean
}

export interface QueuedSplit extends SplitSchedule {
	job: SplitJob
	signal: AbortSignal
	resolve: (ok: boolean) => void
}

export interface ImmediateEntry {
	el: HTMLElement
	resolve: (slot: number) => void
}

/** Un mot (ou un bout de mot, par ligne) mesuré dans le texte réel. */
export interface Piece {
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

export interface Word extends Piece {
	source: Text
	/** Instant (s, relatif au début du bloc) où le front de la vague atteint le début / la fin du mot. */
	t0: number
	t1: number
}

/** Transformation de la mise en page vers le viewport induite par les ancêtres (échelle, rotation, inclinaison). */
export interface Linear {
	a: number
	b: number
	c: number
	d: number
}

/** Élément du calque qui doit recouvrir exactement une zone du texte réel. */
export interface Anchor {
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
export interface Fragment {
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

export interface Decoration {
	line: string
	props: ReadonlyArray<readonly [string, string]>
}

export interface TextStyle {
	color: string
	fontSize: number
	rtl: boolean
	/** Valeur calculée de `text-shadow` (`none` si absente). */
	shadow: string
	decorations: Decoration[]
}

export interface Ancestry {
	style: CSSStyleDeclaration
	decoration: Decoration | null
	/** Vrai si la décoration de ce nœud ne se propage pas à ses descendants. */
	stops: boolean
}

/** Styles calculés lus pendant une mesure : chaque nœud n'est interrogé qu'une fois. */
export interface StyleCache {
	styles: Map<HTMLElement, TextStyle>
	ancestry: Map<HTMLElement, Ancestry>
}

export interface Track {
	el: HTMLElement
	keyframes: Keyframe[]
	/** Durée et délai (s). */
	duration: number
	delay: number
}

export interface TextBlock {
	/** Élément dont le texte est mesuré. */
	root: HTMLElement
	/** Sous-arbres de `root` dont le texte appartient à un autre bloc. */
	exclude: HTMLElement[]
}

export interface Layer {
	/** Élément qui contient le texte réel. */
	parent: HTMLElement
	el: HTMLSpanElement
	/** Repères aux positions (0,0), (100,0) et (0,100) de la mise en page : leur mesure donne la transformation des ancêtres. */
	probes: readonly [HTMLSpanElement, HTMLSpanElement, HTMLSpanElement]
}

export interface SplitPlan {
	block: TextBlock
	offset: number
	fragments: Fragment[]
	anchors: Anchor[]
	layers: Layer[]
	tracks: Track[]
	animations: Animation[]
}

export interface RevealTiming {
	/** Instant (s) où le premier bloc commence à se révéler. */
	start: number
	/** Instant (s) où le front de la vague a traversé le dernier mot. */
	sweepEnd: number
}

export interface SplitSettings {
	singlePhrase: boolean
	childStagger: number
	baseDelay: number
	speed: number
	jitter: number
	theme: string | undefined
}

export interface SplitState {
	/** Fin (s) de l'animation la plus longue, délai compris. */
	maxEnd: number
	sweepEnd: number
}

export interface Split {
	job: SplitJob
	state: SplitState
	weight: number
	/** Animations créées en pause pendant le découpage : le déclenchement n'a plus qu'à les lancer. */
	animations: () => Animation[]
	dispose: () => void
}

export interface PlaybackConfig {
	el: HTMLElement
	split: Split
	animations: Animation[]
	followers: PopTarget[]
	baseDelay: number
	signal: AbortSignal
}

export interface Playback {
	/** Signal annulé quand le reveal est terminé ou abandonné. */
	life: AbortSignal
	/** Affiche le texte tout de suite, sans vague, et fait apparaître les followers. */
	skip: () => void
	/** Passe en `idle` : le texte est masqué et surveillé jusqu'au déclenchement. */
	arm: () => void
	play: () => void
}

export interface Watch {
	onChange: () => void
	box: string | undefined
}

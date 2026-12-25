import { FOLLOW_ATTR, POP_STATE_ATTR } from "@/utils/pop"

export const DEFAULT_SPEED = 90
export const DEFAULT_JITTER = 0.2
export const DEFAULT_CHILD_STAGGER = 0.08
export const START_DELAY = 0.05
export const IMMEDIATE_STAGGER = 0.12
export const FINISH_MARGIN_MS = 400

export const LAYER_CLASS = "text-reveal-layer"
export const LINE_CLASS = "text-reveal-line"
export const DECO_CLASS = "text-reveal-deco"
export const PROBE_CLASS = "text-reveal-probe"

export const REVEAL_SELECTOR = "[data-text-reveal]"
export const FOLLOW_SELECTOR = `[${FOLLOW_ATTR}]`
export const BLOCK_SELECTOR = "[data-text-reveal-block]"
export const SKIPPED_PARENTS = `script, style, noscript, textarea, svg, .${LAYER_CLASS}`

export const HAS_TEXT = /\S/

export const REVEAL_CSS = `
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

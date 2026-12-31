export default defineNuxtPlugin(() => {
	const text = "Enjoy scrolling through my portfolio"
	const width = text.length + 8

	const border = "*".repeat(width)
	const space = `*${" ".repeat(width - 2)}*`

	const base = "font-family: monospace; font-size: 14px; font-weight: bold;"
	const violet = `${base} color: oklch(0.5457 0.2614 283.1);`
	const lime = `${base} color: oklch(0.928 0.2202 125);`

	window.console.log(
		`%c${border}\n${space}\n*   %c${text}%c   *\n${space}\n${border}\n\n%cRémy Canal → https://www.linkedin.com/in/remy-canal/`,
		lime,
		violet,
		lime,
		violet
	)
})

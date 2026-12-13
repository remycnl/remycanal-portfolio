import type { BadgeData, BadgeLabels } from "@/types/badge"
import { withAlpha } from "@/utils/theme/readThemeColor"

export const BADGE_TEXTURE_WIDTH = 1024
export const BADGE_TEXTURE_HEIGHT = 1434

const BARCODE_BARS = [
	3, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 2, 1, 3, 2, 1, 1, 2,
	3, 1, 2, 1, 2, 3,
]
const MARGIN = 56
const CONTENT_WIDTH = BADGE_TEXTURE_WIDTH - MARGIN * 2

const DEFAULT_LABELS: BadgeLabels = {
	scan: "SCAN TO SAY HI",
	email: "EMAIL",
	portfolio: "PORTFOLIO",
	details: "DETAILS",
	badge: "BADGE",
}

const labelsOf = (data: BadgeData): BadgeLabels => data.labels ?? DEFAULT_LABELS

function roundRect(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	w: number,
	h: number,
	r: number
) {
	ctx.beginPath()
	ctx.moveTo(x + r, y)
	ctx.arcTo(x + w, y, x + w, y + h, r)
	ctx.arcTo(x + w, y + h, x, y + h, r)
	ctx.arcTo(x, y + h, x, y, r)
	ctx.arcTo(x, y, x + w, y, r)
	ctx.closePath()
}

function clearCanvas(ctx: CanvasRenderingContext2D) {
	ctx.clearRect(0, 0, BADGE_TEXTURE_WIDTH, BADGE_TEXTURE_HEIGHT)
}

function setLetterSpacing(ctx: CanvasRenderingContext2D, px: number) {
	ctx.letterSpacing = `${px}px`
}

function fitFontSize(
	ctx: CanvasRenderingContext2D,
	text: string,
	maxWidth: number,
	maxSize: number,
	minSize: number,
	weight: number,
	family: string
): number {
	let size = maxSize
	while (size > minSize) {
		ctx.font = `${weight} ${size}px "${family}", system-ui, sans-serif`
		if (ctx.measureText(text).width <= maxWidth) break
		size -= 2
	}
	return size
}

interface BlurZone {
	x: number
	y: number
	w: number
	h: number
}

const BLUR_DOWNSCALE = 4

function drawReadabilityBlur(ctx: CanvasRenderingContext2D, zones: BlurZone[]) {
	if (typeof document === "undefined" || zones.length === 0) return
	const width = ctx.canvas.width
	const height = ctx.canvas.height
	if (width === 0 || height === 0) return

	const lowW = Math.max(1, Math.round(width / BLUR_DOWNSCALE))
	const lowH = Math.max(1, Math.round(height / BLUR_DOWNSCALE))
	const k = lowW / BADGE_TEXTURE_WIDTH

	const makeLayer = () => {
		const canvas = document.createElement("canvas")
		canvas.width = lowW
		canvas.height = lowH
		return { canvas, ctx: canvas.getContext("2d") }
	}
	const blurred = makeLayer()
	const maskSharp = makeLayer()
	const mask = makeLayer()
	if (!blurred.ctx || !maskSharp.ctx || !mask.ctx) return

	blurred.ctx.imageSmoothingQuality = "high"
	blurred.ctx.filter = `blur(${6 * k}px)`
	blurred.ctx.drawImage(ctx.canvas, 0, 0, lowW, lowH)
	blurred.ctx.filter = "none"

	maskSharp.ctx.fillStyle = "#fff"
	for (const zone of zones) {
		const zw = zone.w * k
		const zh = zone.h * k
		roundRect(maskSharp.ctx, zone.x * k, zone.y * k, zw, zh, Math.min(zw, zh) * 0.3)
		maskSharp.ctx.fill()
	}
	mask.ctx.filter = `blur(${32 * k}px)`
	mask.ctx.drawImage(maskSharp.canvas, 0, 0)
	mask.ctx.filter = "none"

	blurred.ctx.globalCompositeOperation = "destination-in"
	blurred.ctx.drawImage(mask.canvas, 0, 0)

	ctx.imageSmoothingQuality = "high"
	ctx.drawImage(blurred.canvas, 0, 0, BADGE_TEXTURE_WIDTH, BADGE_TEXTURE_HEIGHT)
}

function drawBrandMark(
	ctx: CanvasRenderingContext2D,
	data: BadgeData,
	size: number,
	x: number,
	centerY: number
) {
	ctx.fillStyle = data.colors.nameColor
	roundRect(ctx, x, centerY - size / 2, size, size, size * 0.24)
	ctx.fill()
}

let rasterizedLogo: {
	source: HTMLImageElement
	pixels: number
	canvas: HTMLCanvasElement
} | null = null

function getRasterizedLogo(source: HTMLImageElement, logicalSize: number, scale: number) {
	const pixels = Math.max(1, Math.round(logicalSize * scale))
	if (rasterizedLogo?.source === source && rasterizedLogo.pixels === pixels) {
		return rasterizedLogo.canvas
	}
	const canvas = document.createElement("canvas")
	canvas.width = pixels
	canvas.height = pixels
	const logoCtx = canvas.getContext("2d")
	if (logoCtx) {
		logoCtx.imageSmoothingQuality = "high"
		logoCtx.drawImage(source, 0, 0, pixels, pixels)
	}
	rasterizedLogo = { source, pixels, canvas }
	return canvas
}

function drawBrandPattern(
	ctx: CanvasRenderingContext2D,
	data: BadgeData,
	logoImage: HTMLImageElement
) {
	if (typeof document === "undefined") return
	const layer = document.createElement("canvas")
	layer.width = ctx.canvas.width
	layer.height = ctx.canvas.height
	const layerCtx = layer.getContext("2d")
	if (!layerCtx || layer.width === 0 || layer.height === 0) return

	const scale = layer.width / BADGE_TEXTURE_WIDTH
	layerCtx.scale(scale, scale)
	layerCtx.imageSmoothingQuality = "high"

	const TILE = 210
	const LOGO_SIZE = 156
	const ROTATION = (-18 * Math.PI) / 180
	const pad = TILE * 2
	const reach = LOGO_SIZE * 0.72
	const logo = getRasterizedLogo(logoImage, LOGO_SIZE, scale)

	let rowIndex = 0
	for (let row = -pad; row < BADGE_TEXTURE_HEIGHT + pad; row += TILE, rowIndex++) {
		const offsetX = rowIndex % 2 === 0 ? 0 : TILE / 2
		for (let col = -pad; col < BADGE_TEXTURE_WIDTH + pad; col += TILE) {
			const x = col + offsetX
			if (
				x < -reach ||
				x > BADGE_TEXTURE_WIDTH + reach ||
				row < -reach ||
				row > BADGE_TEXTURE_HEIGHT + reach
			) {
				continue
			}
			layerCtx.save()
			layerCtx.translate(x, row)
			layerCtx.rotate(ROTATION)
			layerCtx.drawImage(logo, -LOGO_SIZE / 2, -LOGO_SIZE / 2, LOGO_SIZE, LOGO_SIZE)
			layerCtx.restore()
		}
	}

	layerCtx.globalCompositeOperation = "source-in"
	const DIAGONAL_ANGLE = (40 * Math.PI) / 180 // inclinaison depuis l'horizontale (un vrai coin-à-coin ferait ~54°)
	const diagonalHalfLength = (BADGE_TEXTURE_WIDTH + BADGE_TEXTURE_HEIGHT) / 2
	const centerX = BADGE_TEXTURE_WIDTH / 2
	const centerY = BADGE_TEXTURE_HEIGHT / 2
	const dx = Math.cos(DIAGONAL_ANGLE) * diagonalHalfLength
	const dy = Math.sin(DIAGONAL_ANGLE) * diagonalHalfLength
	const gradient = layerCtx.createLinearGradient(
		centerX - dx,
		centerY + dy,
		centerX + dx,
		centerY - dy
	)
	const PEAK_ALPHA = 0.35 // intensité au centre : un reflet retenu, jamais un blanc qui claque
	const MIN_ALPHA = 0.05 // plancher partout ailleurs : jamais de noir opaque, toujours un léger voile
	const BAND_WIDTH = 0.06 // écart-type de la bosse (fraction 0–1 de la diagonale) : plus petit = bande plus fine
	const GRADIENT_STOPS = 44
	for (let i = 0; i <= GRADIENT_STOPS; i++) {
		const t = i / GRADIENT_STOPS
		const bump = Math.exp(-((t - 0.5) ** 2) / (2 * BAND_WIDTH ** 2))
		const intensity = MIN_ALPHA + (PEAK_ALPHA - MIN_ALPHA) * bump
		gradient.addColorStop(t, withAlpha(data.colors.nameColor, intensity))
	}
	layerCtx.fillStyle = gradient
	layerCtx.fillRect(0, 0, BADGE_TEXTURE_WIDTH, BADGE_TEXTURE_HEIGHT)

	ctx.drawImage(layer, 0, 0, BADGE_TEXTURE_WIDTH, BADGE_TEXTURE_HEIGHT)
}

function drawHeader(ctx: CanvasRenderingContext2D, data: BadgeData) {
	const markSize = 40
	const centerY = 62 + markSize / 2
	drawBrandMark(ctx, data, markSize, MARGIN, centerY)

	ctx.fillStyle = data.colors.nameColor
	ctx.font = '400 38px "VG5000", ui-monospace, monospace'
	ctx.textBaseline = "middle"
	ctx.textAlign = "left"
	ctx.fillText(data.company, MARGIN + markSize + 18, centerY + 1)

	ctx.fillStyle = data.colors.metaColor
	ctx.font = '400 24px "VG5000", ui-monospace, monospace'
	ctx.textAlign = "right"
	ctx.fillText(data.date.toUpperCase(), BADGE_TEXTURE_WIDTH - MARGIN, centerY - 14)
	ctx.fillText(data.location.toUpperCase(), BADGE_TEXTURE_WIDTH - MARGIN, centerY + 18)
}

function drawNameBlock(ctx: CanvasRenderingContext2D, data: BadgeData) {
	ctx.textAlign = "left"
	ctx.textBaseline = "alphabetic"
	ctx.fillStyle = data.colors.nameColor
	const nameSize = fitFontSize(ctx, data.name, CONTENT_WIDTH, 150, 100, 400, "VG5000") // 400 = seul poids existant
	ctx.font = `400 ${nameSize}px "VG5000", ui-monospace, monospace`
	ctx.fillText(data.name, MARGIN, 850)

	ctx.fillStyle = data.colors.roleColor
	ctx.font = '400 36px "VG5000", ui-monospace, monospace'
	ctx.fillText(data.roleType.toUpperCase(), MARGIN, 918, CONTENT_WIDTH)

	if (data.tagline) {
		ctx.fillStyle = data.colors.accentColor
		ctx.font = '400 26px "VG5000", ui-monospace, monospace'
		setLetterSpacing(ctx, 2)
		ctx.fillText(data.tagline.toUpperCase(), MARGIN, 966, CONTENT_WIDTH)
		setLetterSpacing(ctx, 0)
	}
}

function drawVenueBlock(ctx: CanvasRenderingContext2D, data: BadgeData) {
	ctx.fillStyle = withAlpha(data.colors.nameColor, 0.08)
	ctx.fillRect(MARGIN, 1030, CONTENT_WIDTH, 2)

	ctx.fillStyle = data.colors.metaColor
	ctx.font = '400 28px "VG5000", ui-monospace, monospace'
	ctx.fillText(data.venue.toUpperCase(), MARGIN, 1082, CONTENT_WIDTH)
	ctx.globalAlpha = 0.65
	ctx.fillText(data.address.toUpperCase(), MARGIN, 1122, CONTENT_WIDTH)
	ctx.globalAlpha = 1
}

function drawFooter(ctx: CanvasRenderingContext2D, data: BadgeData) {
	ctx.fillStyle = data.colors.footerText
	ctx.font = '400 34px "VG5000", ui-monospace, monospace'
	ctx.textAlign = "center"
	ctx.textBaseline = "middle"
	ctx.fillText(data.website, BADGE_TEXTURE_WIDTH / 2, BADGE_TEXTURE_HEIGHT - 61)
}

function fillBackground(ctx: CanvasRenderingContext2D, data: BadgeData) {
	clearCanvas(ctx)
	ctx.fillStyle = data.colors.cardBg
	ctx.fillRect(0, 0, BADGE_TEXTURE_WIDTH, BADGE_TEXTURE_HEIGHT)
}

export function drawBadgeFrontFace(
	ctx: CanvasRenderingContext2D,
	data: BadgeData,
	logoImage: HTMLImageElement | null
): void {
	fillBackground(ctx, data)
	if (logoImage) {
		drawBrandPattern(ctx, data, logoImage)
		drawReadabilityBlur(ctx, [
			{ x: 0, y: 44, w: BADGE_TEXTURE_WIDTH, h: 84 }, // en-tête
			{ x: 0, y: 700, w: BADGE_TEXTURE_WIDTH, h: 300 }, // nom / rôle / tagline
			{ x: 0, y: 1010, w: BADGE_TEXTURE_WIDTH, h: 145 }, // lieu / adresse
			{ x: 0, y: 1320, w: BADGE_TEXTURE_WIDTH, h: 90 }, // site (bas de carte)
		])
	}
	drawHeader(ctx, data)
	drawNameBlock(ctx, data)
	drawVenueBlock(ctx, data)
	drawFooter(ctx, data)
}

function drawBackHeader(ctx: CanvasRenderingContext2D, data: BadgeData) {
	ctx.fillStyle = data.colors.accentColor
	ctx.fillRect(0, 0, BADGE_TEXTURE_WIDTH, 16)

	const markSize = 38
	const centerY = 16 + 42 + markSize / 2
	drawBrandMark(ctx, data, markSize, MARGIN, centerY)

	ctx.fillStyle = data.colors.nameColor
	ctx.font = '400 40px "VG5000", ui-monospace, monospace'
	ctx.textAlign = "left"
	ctx.textBaseline = "middle"
	ctx.fillText(data.company, MARGIN + markSize + 18, centerY + 1)
	ctx.fillStyle = data.colors.roleColor
	ctx.font = '400 28px "VG5000", ui-monospace, monospace'
	ctx.textAlign = "right"
	ctx.fillText(
		`${data.eventCode} / ${labelsOf(data).badge}`,
		BADGE_TEXTURE_WIDTH - MARGIN,
		centerY + 1
	)
}

function drawQrBlock(
	ctx: CanvasRenderingContext2D,
	data: BadgeData,
	qrImage: HTMLImageElement | null
) {
	const qrSize = 300
	const qrX = MARGIN
	const qrY = 176
	ctx.fillStyle = data.colors.nameColor
	roundRect(ctx, qrX - 18, qrY - 18, qrSize + 36, qrSize + 36, 20)
	ctx.fill()
	if (qrImage) {
		ctx.drawImage(qrImage, qrX, qrY, qrSize, qrSize)
	}

	const textX = qrX + qrSize + 52
	const textWidth = BADGE_TEXTURE_WIDTH - textX - MARGIN

	const linkedinText = "linkedin.com/in/remy-canal"
	const values = [linkedinText, data.email, data.website].filter(
		(value): value is string => Boolean(value)
	)
	const valueSize = Math.min(
		...values.map((value) => fitFontSize(ctx, value, textWidth, 32, 20, 400, "VG5000"))
	)
	const valueFont = `400 ${valueSize}px "VG5000", ui-monospace, monospace`

	ctx.textAlign = "left"
	ctx.fillStyle = data.colors.metaColor
	ctx.font = '400 28px "VG5000", ui-monospace, monospace'
	ctx.fillText(labelsOf(data).scan, textX, qrY + 34, textWidth)
	ctx.fillStyle = data.colors.accentColor
	ctx.font = valueFont
	ctx.fillText(linkedinText, textX, qrY + 80, textWidth)

	if (data.email) {
		ctx.fillStyle = data.colors.metaColor
		ctx.font = '400 26px "VG5000", ui-monospace, monospace'
		ctx.fillText(labelsOf(data).email, textX, qrY + 150, textWidth)
		ctx.fillStyle = data.colors.roleColor
		ctx.font = valueFont
		ctx.fillText(data.email, textX, qrY + 192, textWidth)
	}

	if (data.website) {
		ctx.fillStyle = data.colors.metaColor
		ctx.font = '400 26px "VG5000", ui-monospace, monospace'
		ctx.fillText(labelsOf(data).portfolio, textX, qrY + 256, textWidth)
		ctx.fillStyle = data.colors.roleColor
		ctx.font = valueFont
		ctx.fillText(data.website, textX, qrY + 298, textWidth)
	}
}

function drawAddressBlock(ctx: CanvasRenderingContext2D, data: BadgeData) {
	const y = 636
	ctx.fillStyle = withAlpha(data.colors.nameColor, 0.08)
	ctx.fillRect(MARGIN, y, CONTENT_WIDTH, 2)
	ctx.fillStyle = data.colors.metaColor
	ctx.font = '400 28px "VG5000", ui-monospace, monospace'
	ctx.textAlign = "left"
	ctx.fillText(labelsOf(data).details, MARGIN, y + 50, CONTENT_WIDTH)
	ctx.fillStyle = data.colors.roleColor
	ctx.font = '400 32px "VG5000", ui-monospace, monospace'
	ctx.fillText(data.venue, MARGIN, y + 104, CONTENT_WIDTH)
	ctx.globalAlpha = 0.72
	ctx.fillText(data.address, MARGIN, y + 148, CONTENT_WIDTH)
	ctx.globalAlpha = 1
	ctx.fillText(data.location, MARGIN, y + 192, CONTENT_WIDTH)
}

function drawBarcode(ctx: CanvasRenderingContext2D, data: BadgeData) {
	const y = 1190
	const barHeight = 90
	let x = MARGIN
	const scale = CONTENT_WIDTH / BARCODE_BARS.reduce((sum, w) => sum + w * 3.5, 0)
	ctx.fillStyle = data.colors.accentColor
	BARCODE_BARS.forEach((w, i) => {
		const barWidth = w * 3.5 * scale
		if (i % 2 === 0) ctx.fillRect(x, y, barWidth, barHeight)
		x += barWidth
	})
	const scanned = `*${data.barcodeCode}*`
	ctx.fillStyle = data.colors.metaColor
	ctx.globalAlpha = 0.55
	ctx.font = '400 24px "VG5000", ui-monospace, monospace'
	ctx.textAlign = "left"
	ctx.fillText(scanned, MARGIN, y + barHeight + 38)
	ctx.globalAlpha = 1
}

export function drawBadgeBackFace(
	ctx: CanvasRenderingContext2D,
	data: BadgeData,
	qrImage: HTMLImageElement | null
): void {
	fillBackground(ctx, data)
	drawBackHeader(ctx, data)
	drawQrBlock(ctx, data, qrImage)
	drawAddressBlock(ctx, data)
	drawBarcode(ctx, data)
	drawFooter(ctx, data)
}

// ─── Sangle ──────────────────────────────────────────────────────────────────
export const STRAP_TEXTURE_WIDTH = 2048
export const STRAP_TEXTURE_HEIGHT = 448

const WEAVE_STEP = 8
const STRAP_BORDER_Y = 22
const STRAP_BORDER_THICKNESS = 10

function drawTwill(
	ctx: CanvasRenderingContext2D,
	width: number,
	height: number,
	color: string,
	lineWidth: number
) {
	ctx.strokeStyle = color
	ctx.lineWidth = lineWidth
	ctx.beginPath()
	for (let x = -height; x < width + height; x += WEAVE_STEP) {
		ctx.moveTo(x, 0)
		ctx.lineTo(x + height, height)
	}
	ctx.stroke()
}

export function drawStrapTexture(
	ctx: CanvasRenderingContext2D,
	label: string,
	tag: string,
	baseColor: string,
	inkColor: string
): void {
	const width = STRAP_TEXTURE_WIDTH
	const height = STRAP_TEXTURE_HEIGHT
	ctx.clearRect(0, 0, width, height)

	ctx.fillStyle = baseColor
	ctx.fillRect(0, 0, width, height)
	ctx.fillStyle = withAlpha(inkColor, 0.035)
	for (let y = 0; y < height; y += 4) ctx.fillRect(0, y, width, 1)
	drawTwill(ctx, width, height, withAlpha(inkColor, 0.05), 2)
	drawTwill(ctx, width, height, withAlpha(baseColor, 0.25), 1)

	ctx.fillStyle = withAlpha(inkColor, 0.16)
	ctx.fillRect(0, STRAP_BORDER_Y, width, STRAP_BORDER_THICKNESS)
	ctx.fillRect(
		0,
		height - STRAP_BORDER_Y - STRAP_BORDER_THICKNESS,
		width,
		STRAP_BORDER_THICKNESS
	)
	ctx.fillStyle = withAlpha(inkColor, 0.07)
	ctx.fillRect(0, STRAP_BORDER_Y + STRAP_BORDER_THICKNESS + 6, width, 3)
	ctx.fillRect(0, height - STRAP_BORDER_Y - STRAP_BORDER_THICKNESS - 9, width, 3)

	ctx.textBaseline = "middle"
	ctx.textAlign = "left"
	ctx.font = '400 150px "VG5000", ui-monospace, monospace'
	const labelWidth = ctx.measureText(label).width
	ctx.font = '400 94px "VG5000", ui-monospace, monospace'
	const tagTextWidth = ctx.measureText(tag).width
	const pillPadding = 46
	const pillWidth = tagTextWidth + pillPadding * 2
	const pillHeight = 142
	const gap = 70
	const startX = width * 0.36 - (labelWidth + gap + pillWidth) / 2
	const centerY = height / 2 + 4

	ctx.fillStyle = withAlpha(inkColor, 0.94)
	ctx.font = '400 150px "VG5000", ui-monospace, monospace'
	ctx.fillText(label, startX, centerY)

	const pillX = startX + labelWidth + gap
	ctx.strokeStyle = withAlpha(inkColor, 0.94)
	ctx.lineWidth = 8
	roundRect(ctx, pillX, centerY - pillHeight / 2, pillWidth, pillHeight, 22)
	ctx.stroke()
	ctx.font = '400 94px "VG5000", ui-monospace, monospace'
	ctx.textAlign = "center"
	ctx.fillText(tag, pillX + pillWidth / 2, centerY + 4)
}

export function drawStrapBumpTexture(ctx: CanvasRenderingContext2D): void {
	const width = STRAP_TEXTURE_WIDTH
	const height = STRAP_TEXTURE_HEIGHT
	ctx.fillStyle = "#808080"
	ctx.fillRect(0, 0, width, height)
	ctx.fillStyle = "rgba(255,255,255,0.18)"
	for (let y = 0; y < height; y += 4) ctx.fillRect(0, y, width, 2)
	drawTwill(ctx, width, height, "rgba(255,255,255,0.35)", 3)
	drawTwill(ctx, width, height, "rgba(0,0,0,0.3)", 2)
	ctx.fillStyle = "#b8b8b8"
	ctx.fillRect(0, STRAP_BORDER_Y, width, STRAP_BORDER_THICKNESS)
	ctx.fillRect(
		0,
		height - STRAP_BORDER_Y - STRAP_BORDER_THICKNESS,
		width,
		STRAP_BORDER_THICKNESS
	)
}

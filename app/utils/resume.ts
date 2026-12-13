export interface ResumePeriod {
	start: string
	end?: string | null
}

export interface ResumeImage {
	src: string
	alt: string
}

export interface ResumeDocument {
	label: string
	href: string
}

export interface ResumeTool {
	name: string
	logo: string
	background?: string
}

const DURATION_UNITS: Record<
	string,
	{ year: [string, string]; month: [string, string] }
> = {
	en: { year: ["yr", "yrs"], month: ["mo", "mos"] },
	fr: { year: ["an", "ans"], month: ["mois", "mois"] },
}

const toMonthIndex = (month: string) => {
	const [year = 0, m = 1] = month.split("-").map(Number)

	return year * 12 + (m - 1)
}

export const currentMonth = (date = new Date()) =>
	`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`

export const formatMonth = (
	month: string,
	style: "short" | "long" = "short",
	locale = "en"
) => {
	const [year = 0, m = 1] = month.split("-").map(Number)

	return new Intl.DateTimeFormat(locale, {
		month: style,
		year: "numeric",
		timeZone: "UTC",
	}).format(new Date(Date.UTC(year, m - 1, 1)))
}

export const formatDuration = (period: ResumePeriod, today: string, locale = "en") => {
	const total = toMonthIndex(period.end ?? today) - toMonthIndex(period.start) + 1

	if (total < 1) {
		return ""
	}

	const units = DURATION_UNITS[locale] ?? DURATION_UNITS.en!
	const years = Math.floor(total / 12)
	const months = total % 12

	return [
		years > 0 ? `${years} ${units.year[years > 1 ? 1 : 0]}` : "",
		months > 0 ? `${months} ${units.month[months > 1 ? 1 : 0]}` : "",
	]
		.filter(Boolean)
		.join(" ")
}

export const describePeriod = (period: ResumePeriod, today: string, locale = "en") => ({
	start: formatMonth(period.start, "short", locale),
	end: period.end ? formatMonth(period.end, "short", locale) : null,
	duration: formatDuration(period, today, locale),
})

export const fileExtension = (href: string) => {
	const { pathname } = new URL(href, "https://placeholder.invalid")

	return /\.([a-z0-9]{2,5})$/i.exec(pathname)?.[1]?.toUpperCase() ?? null
}

const HEX = /^#(?:[0-9a-f]{3}){1,2}$/i

const DARK_LUMINANCE = 0.15

const linearChannel = (digits: string, offset: number) => {
	const value = Number.parseInt(digits.slice(offset, offset + 2), 16) / 255

	return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

const relativeLuminance = (hex: string) => {
	const digits = hex.slice(1)
	const full = digits.length === 3 ? [...digits].map((d) => d + d).join("") : digits

	return (
		0.2126 * linearChannel(full, 0) +
		0.7152 * linearChannel(full, 2) +
		0.0722 * linearChannel(full, 4)
	)
}

export const logoFrameStyle = (background?: string) => {
	if (!background || !HEX.test(background)) {
		return undefined
	}

	const border =
		relativeLuminance(background) < DARK_LUMINANCE
			? `color-mix(in srgb, ${background}, white 28%)`
			: `color-mix(in srgb, ${background}, black 22%)`

	return { backgroundColor: background, borderColor: border }
}

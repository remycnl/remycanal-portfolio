import { z } from "zod"
import { requireTestimonialAdmin } from "../../../utils/admin"
import { translatePair } from "../../../utils/translate"

const schema = z.object({
	message: z.string().trim().max(500).nullish(),
	role: z.string().trim().max(80).nullish(),
	source: z.enum(["fr", "en", ""]).nullish(),
})

export default defineEventHandler(async (event) => {
	await requireTestimonialAdmin(event)

	const body = schema.safeParse(await readBody(event))
	if (!body.success)
		throw createError({ statusCode: 400, statusMessage: "Invalid request" })

	const { message, role, source } = body.data
	const texts = [message, role].filter((text): text is string => !!text)
	if (!texts.length)
		throw createError({ statusCode: 400, statusMessage: "Nothing to translate" })

	const result = await translatePair(texts, source || undefined)

	let i = 0
	return {
		sourceLocale: result.sourceLocale,
		message: message ? result.texts[i++]! : "",
		role: role ? result.texts[i]! : "",
	}
})

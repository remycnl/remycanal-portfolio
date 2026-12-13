import { z } from "zod"
import { requireTestimonialAdmin } from "../../../utils/admin"
import { translatePair } from "../../../utils/translate"

const schema = z.object({
	message: z.string().trim().max(500),
	role: z.string().trim().max(80),
	source: z.enum(["fr", "en"]).nullable(),
})

export default defineEventHandler(async (event) => {
	await requireTestimonialAdmin(event)
	const body = schema.safeParse(await readBody(event))
	const texts = body.success ? [body.data.message, body.data.role].filter(Boolean) : []
	if (!body.success || !texts.length)
		throw createError({ statusCode: 400, statusMessage: "Invalid request" })

	const result = await translatePair(texts, body.data.source ?? undefined)
	let i = 0
	return {
		sourceLocale: result.sourceLocale,
		message: body.data.message ? result.texts[i++]! : "",
		role: body.data.role ? result.texts[i]! : "",
	}
})

import { z } from "zod"
import { useSupabaseAdmin } from "../../../utils/supabase"
import { requireTestimonialAdmin } from "../../../utils/admin"

const paramsSchema = z.object({ id: z.string().uuid() })
const translation = z.strictObject({
	message: z.string().trim().max(1000),
	role: z.string().trim().max(160),
})
const bodySchema = z
	.strictObject({
		approved: z.boolean(),
		name: z.string().trim().min(1).max(50),
		role: z.string().trim().max(80).nullable(),
		message: z.string().trim().max(500).nullable(),
		source_locale: z.enum(["fr", "en"]).nullable(),
		translations: z.strictObject({ fr: translation, en: translation }).partial(),
	})
	.partial()
	.refine((body) => Object.keys(body).length > 0)

export default defineEventHandler(async (event) => {
	await requireTestimonialAdmin(event)
	const params = paramsSchema.safeParse(event.context.params)
	const body = bodySchema.safeParse(await readBody(event))
	if (!params.success || !body.success)
		throw createError({ statusCode: 400, statusMessage: "Invalid request" })

	const { data, error } = await useSupabaseAdmin()
		.from("testimonials")
		.update(body.data)
		.eq("id", params.data.id)
		.select("id, name, role, message, approved, avatar_url, source_locale, translations")
		.maybeSingle()

	if (error) {
		console.error("Admin testimonial update failed:", error)
		throw createError({ statusCode: 500, statusMessage: "Could not update testimonial" })
	}
	if (!data)
		throw createError({ statusCode: 404, statusMessage: "Testimonial not found" })
	return data
})

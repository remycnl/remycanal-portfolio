import { useSupabaseAdmin } from "../../utils/supabase"
import { requireTestimonialAdmin } from "../../utils/admin"

export default defineEventHandler(async (event) => {
	await requireTestimonialAdmin(event)

	const { data, error } = await useSupabaseAdmin()
		.from("testimonials")
		.select(
			"id, name, role, message, drawing, avatar_url, source_locale, translations, approved, created_at"
		)
		.order("created_at", { ascending: false })
		.limit(200)

	if (error) {
		console.error("Admin testimonials read failed:", error)
		throw createError({ statusCode: 500, statusMessage: "Could not load testimonials" })
	}

	setHeader(event, "Cache-Control", "private, no-store")
	return data
})

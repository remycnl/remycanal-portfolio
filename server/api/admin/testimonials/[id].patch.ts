import { z } from 'zod'
import { useSupabaseAdmin } from '../../../utils/supabase'
import { requireTestimonialAdmin } from '../../../utils/admin'

const paramsSchema = z.object({ id: z.string().uuid() })
const bodySchema = z.object({ approved: z.boolean() })

export default defineEventHandler(async (event) => {
  await requireTestimonialAdmin(event)

  const params = paramsSchema.safeParse(event.context.params)
  const body = bodySchema.safeParse(await readBody(event))
  if (!params.success || !body.success) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid request' })
  }

  const { data, error } = await useSupabaseAdmin()
    .from('testimonials')
    .update({ approved: body.data.approved })
    .eq('id', params.data.id)
    .select('id, approved, avatar_url')
    .maybeSingle()

  if (error) {
    console.error('Admin testimonial update failed:', error)
    throw createError({ statusCode: 500, statusMessage: 'Could not update testimonial' })
  }
  if (!data) throw createError({ statusCode: 404, statusMessage: 'Testimonial not found' })

  return data
})

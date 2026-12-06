import { z } from 'zod'
import { useSupabaseAdmin } from '../../../utils/supabase'
import { requireTestimonialAdmin } from '../../../utils/admin'
import { AVATAR_BUCKET, avatarPathFromUrl } from '../../../utils/testimonials'

const paramsSchema = z.object({ id: z.string().uuid() })

export default defineEventHandler(async (event) => {
  await requireTestimonialAdmin(event)

  const params = paramsSchema.safeParse(event.context.params)
  if (!params.success) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid testimonial id' })
  }

  const supabase = useSupabaseAdmin()
  const { data: testimonial, error: readError } = await supabase
    .from('testimonials')
    .select('id, avatar_url')
    .eq('id', params.data.id)
    .maybeSingle()

  if (readError) {
    console.error('Admin testimonial lookup failed:', readError)
    throw createError({ statusCode: 500, statusMessage: 'Could not delete testimonial' })
  }
  if (!testimonial) throw createError({ statusCode: 404, statusMessage: 'Testimonial not found' })

  const avatarPath = avatarPathFromUrl(testimonial.avatar_url)
  if (avatarPath) {
    const { error } = await supabase.storage.from(AVATAR_BUCKET).remove([avatarPath])
    if (error) {
      console.error('Admin avatar removal failed:', error)
      throw createError({ statusCode: 500, statusMessage: 'Could not remove testimonial photo' })
    }
  }

  const { error: deleteError } = await supabase
    .from('testimonials')
    .delete()
    .eq('id', testimonial.id)

  if (deleteError) {
    console.error('Admin testimonial deletion failed:', deleteError)
    if (avatarPath) {
      const { error: repairError } = await supabase
        .from('testimonials')
        .update({ approved: false, avatar_url: null })
        .eq('id', testimonial.id)
      if (repairError) console.error('Could not clear removed avatar reference:', repairError)
    }
    throw createError({ statusCode: 500, statusMessage: 'Could not delete testimonial' })
  }

  return { ok: true }
})

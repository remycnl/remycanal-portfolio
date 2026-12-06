import type { H3Event } from 'h3'
import { useSupabasePublic } from './supabase'

export async function requireTestimonialAdmin(event: H3Event) {
  const { adminEmail } = useRuntimeConfig()
  const authorization = getHeader(event, 'authorization')
  const token = authorization?.match(/^Bearer (.+)$/i)?.[1]

  if (!token) {
    throw createError({ statusCode: 401, statusMessage: 'Authentication required' })
  }
  if (!adminEmail) {
    throw createError({ statusCode: 503, statusMessage: 'Admin access is not configured' })
  }

  const { data, error } = await useSupabasePublic().auth.getUser(token)
  if (error || !data.user) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid session' })
  }
  if (data.user.email?.toLowerCase() !== adminEmail.toLowerCase()) {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }

  return data.user
}

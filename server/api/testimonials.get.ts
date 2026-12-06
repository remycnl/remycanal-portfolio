import { useSupabasePublic } from '../utils/supabase'

export default defineEventHandler(async (event) => {
  const supabase = useSupabasePublic()
  const { data, error } = await supabase
    .from('testimonials')
    .select('id, name, role, message, drawing, avatar_url, created_at')
    .eq('approved', true)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) {
    console.error('Supabase error:', error)
    throw createError({ statusCode: 500, statusMessage: 'Server error' })
  }

  // Cache CDN d'une minute : la base n'est pas sollicitée à chaque visite
  setHeader(event, 'Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300')
  return data
})

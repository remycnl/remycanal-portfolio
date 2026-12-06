import { Resend } from 'resend'
import { CONTACT_FROM_EMAIL } from '../../app/constants/contact'
import { renderTestimonialEmail } from './testimonial-email'

export const AVATAR_BUCKET = 'avatars'
const AVATAR_NAME = /^[0-9a-f-]{36}\.jpg$/i

/** Extrait "uuid.jpg" d'une URL publique Supabase. Renvoie null si le format est inattendu. */
export function avatarPathFromUrl(url: string | null | undefined): string | null {
  if (!url) return null
  const marker = `/${AVATAR_BUCKET}/`
  const i = url.lastIndexOf(marker)
  if (i === -1) return null
  const path = url.slice(i + marker.length).split('?')[0]
  return path && AVATAR_NAME.test(path) ? path : null
}

interface TestimonialNotification {
  name: string
  role?: string
  message?: string
  hasDrawing: boolean
  hasAvatar: boolean
}

/** Notifie la modération sans faire échouer la soumission si l'email est indisponible. */
export async function notifyNewTestimonial(testimonial: TestimonialNotification) {
  const {
    resendApiKey,
    resendFrom,
    contactTo,
    public: { siteUrl },
  } = useRuntimeConfig()
  if (!resendApiKey || !contactTo) return

  try {
    const adminUrl = new URL('/admin', siteUrl).toString()
    const email = renderTestimonialEmail({
      ...testimonial,
      adminUrl,
      siteUrl,
    })
    const resend = new Resend(resendApiKey)
    const { error } = await resend.emails.send({
      from: resendFrom || `Portfolio <${CONTACT_FROM_EMAIL}>`,
      to: [contactTo],
      ...email,
    })

    if (error) console.error('Testimonial notification email failed:', error)
  } catch (error) {
    console.error('Testimonial notification email failed:', error)
  }
}

import { z } from 'zod'
import { randomUUID } from 'node:crypto'
import {
  MAX_POINTS,
  MAX_STROKES,
  MAX_STROKE_WIDTH,
  MIN_STROKE_WIDTH,
} from '../../app/utils/drawing'
import { useSupabaseAdmin } from '../utils/supabase'
import { AVATAR_BUCKET, notifyNewTestimonial } from '../utils/testimonials'

const point = z.tuple([z.number().min(0).max(1000), z.number().min(0).max(1000)])
const strokePoints = z.array(point).min(1).max(MAX_POINTS)
const stroke = z.union([
  strokePoints,
  z.object({
    points: strokePoints,
    width: z.number().int().min(MIN_STROKE_WIDTH).max(MAX_STROKE_WIDTH),
  }),
])

const schema = z
  .object({
    name: z.string().trim().min(1).max(50),
    role: z.string().trim().max(80).optional(),
    message: z.string().trim().max(500).optional(),
    drawing: z.array(stroke).max(MAX_STROKES).optional(),
    avatar: z.string().max(140_000).optional(), // JPEG en base64
    website: z.string().max(200).optional(),
  })
  .refine((d) => d.message || d.drawing?.length, 'A message or a drawing is required')

export default defineEventHandler(async (event) => {
  const contentLength = Number(getHeader(event, 'content-length') ?? 0)
  if (contentLength > 1_500_000) {
    throw createError({ statusCode: 413, statusMessage: 'Request too large' })
  }

  const body = await readBody(event)

  if (typeof body?.website === 'string' && body.website) return { ok: true }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid data' })
  }
  const { name, role, message, drawing, avatar } = parsed.data

  const supabase = useSupabaseAdmin()

  // 1. Photo (optionnelle) : on revérifie que c'est bien un petit JPEG complet
  let avatarUrl: string | null = null
  let avatarPath: string | null = null
  if (avatar) {
    const buf = Buffer.from(avatar, 'base64')
    const isJpeg =
      buf.length > 4 &&
      buf.length <= 100_000 &&
      buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff &&
      buf[buf.length - 2] === 0xff && buf[buf.length - 1] === 0xd9
    if (!isJpeg) {
      throw createError({ statusCode: 400, statusMessage: 'Invalid photo' })
    }
    avatarPath = `${randomUUID()}.jpg`
    const { error } = await supabase.storage
      .from(AVATAR_BUCKET)
      .upload(avatarPath, buf, { contentType: 'image/jpeg' })
    if (error) {
      console.error('Upload error:', error)
      throw createError({ statusCode: 500, statusMessage: 'Server error' })
    }
    avatarUrl = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(avatarPath).data.publicUrl
  }

  // 2. Ligne en base, non validée par défaut
  const { error } = await supabase.from('testimonials').insert({
    name,
    role: role || null,
    message: message || null,
    drawing: drawing?.length ? drawing : null,
    avatar_url: avatarUrl,
  })
  if (error) {
    console.error('Insert error:', error)
    // On ne laisse pas une photo orpheline si l'insertion a échoué
    if (avatarPath) {
      const { error: cleanupError } = await supabase.storage.from(AVATAR_BUCKET).remove([avatarPath])
      if (cleanupError) console.error('Avatar cleanup after failed insert failed:', cleanupError)
    }
    throw createError({ statusCode: 500, statusMessage: 'Server error' })
  }

  await notifyNewTestimonial({
    name,
    role,
    message,
    hasDrawing: Boolean(drawing?.length),
    hasAvatar: Boolean(avatarUrl),
  })
  return { ok: true }
})

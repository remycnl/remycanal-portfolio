const AVATAR_SIZE = 256
const MAX_OUTPUT_BYTES = 100_000
const JPEG_QUALITIES = [0.85, 0.7, 0.55]
const BASE64_CHUNK_SIZE = 0x8000

export async function resizeAvatar(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  try {
    const cropSize = Math.min(bitmap.width, bitmap.height)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = AVATAR_SIZE

    const context = canvas.getContext('2d')
    if (!context) throw new Error('Image canvas is unavailable')

    context.imageSmoothingEnabled = true
    context.imageSmoothingQuality = 'high'
    context.fillStyle = '#fff'
    context.fillRect(0, 0, AVATAR_SIZE, AVATAR_SIZE)
    context.drawImage(
      bitmap,
      (bitmap.width - cropSize) / 2,
      (bitmap.height - cropSize) / 2,
      cropSize,
      cropSize,
      0,
      0,
      AVATAR_SIZE,
      AVATAR_SIZE,
    )

    for (const quality of JPEG_QUALITIES) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', quality),
      )
      if (blob && blob.size <= MAX_OUTPUT_BYTES) {
        return encodeBase64(new Uint8Array(await blob.arrayBuffer()))
      }
    }

    throw new Error('Image conversion exceeded the upload limit')
  } finally {
    bitmap.close()
  }
}

function encodeBase64(bytes: Uint8Array): string {
  let binary = ''
  for (let offset = 0; offset < bytes.length; offset += BASE64_CHUNK_SIZE) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + BASE64_CHUNK_SIZE))
  }
  return btoa(binary)
}

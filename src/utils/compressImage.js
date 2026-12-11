// Comprime imágenes en el navegador para ahorrar cuota en Storage
export async function compressImage(file, maxWidth = 1400, quality = 0.78) {
  if (!file.type.startsWith('image/')) return file

  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxWidth / bitmap.width)
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(bitmap, 0, 0, width, height)

  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) return resolve(file)
        const cleanName = file.name.replace(/\.[^/.]+$/, '') + '.webp'
        resolve(new File([blob], cleanName, { type: 'image/webp' }))
      },
      'image/webp',
      quality
    )
  })
}
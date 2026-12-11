import { supabase } from '../supabase'
import { compressImage } from '../utils/compressImage'

export async function uploadAdventMedia(file, dayNumber) {
  const processedFile = await compressImage(file)
  const ext = processedFile.name.split('.').pop() || 'bin'
  const filePath = `day-${String(dayNumber).padStart(2, '0')}/${Date.now()}.${ext}`

  const { error } = await supabase.storage
    .from('advent-media')
    .upload(filePath, processedFile, { upsert: true })

  if (error) throw new Error(error.message)

  const { data } = supabase.storage.from('advent-media').getPublicUrl(filePath)
  return { processedFile, url: data.publicUrl }
}
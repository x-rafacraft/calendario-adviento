import { useEffect, useState } from 'react'
import {
  Gift,
  Lock,
  Image as ImageIcon,
  Music,
  Mail,
  Ticket,
  Edit3,
  Eye,
  X,
  Upload,
  CheckCircle2,
  Sparkles,
} from 'lucide-react'
import { supabase } from './supabase'

// Comprime imágenes en el navegador para ahorrar cuota en Storage
async function compressImage(file, maxWidth = 1400, quality = 0.78) {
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

export default function App() {
  const [days, setDays] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDay, setSelectedDay] = useState(null)
  const [editMode, setEditMode] = useState(false)
  const [previewAll, setPreviewAll] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const [form, setForm] = useState({
    title: '',
    message: '',
    surprise_type: 'letter',
    media_url: '',
    voucher_text: '',
  })

  useEffect(() => {
    fetchDays()
  }, [])

  async function fetchDays() {
    setLoading(true)
    setErrorMsg('')
    const { data, error } = await supabase
      .from('advent_days')
      .select('*')
      .order('day_number', { ascending: true })

    if (error) {
      setErrorMsg(`Error cargando días: ${error.message}`)
    } else {
      setDays(data || [])
    }
    setLoading(false)
  }

  function isDayUnlocked(day) {
    if (previewAll || editMode) return true
    const now = new Date()
    const unlock = new Date(`${day.unlock_date}T00:00:00`)
    return now >= unlock
  }

  async function handleOpenDay(day) {
    if (!isDayUnlocked(day)) return

    setSelectedDay(day)
    setForm({
      title: day.title || '',
      message: day.message || '',
      surprise_type: day.surprise_type || 'letter',
      media_url: day.media_url || '',
      voucher_text: day.voucher_text || '',
    })

    if (!day.is_opened && !editMode) {
      const { data, error } = await supabase
        .from('advent_days')
        .update({ is_opened: true, opened_at: new Date().toISOString() })
        .eq('day_number', day.day_number)
        .select()
        .single()

      if (!error && data) {
        setDays((prev) =>
          prev.map((item) => (item.day_number === day.day_number ? data : item))
        )
        setSelectedDay(data)
      }
    }
  }

  async function handleFileUpload(e) {
    const file = e.target.files?.[0]
    if (!file || !selectedDay) return

    setUploading(true)
    setErrorMsg('')

    try {
      const processedFile = await compressImage(file)
      const ext = processedFile.name.split('.').pop() || 'bin'
      const filePath = `day-${String(selectedDay.day_number).padStart(2, '0')}/${Date.now()}.${ext}`

      const { error: uploadError } = await supabase.storage
        .from('advent-media')
        .upload(filePath, processedFile, { upsert: true })

      if (uploadError) {
        throw new Error(uploadError.message)
      }

      const { data: publicUrlData } = supabase.storage
        .from('advent-media')
        .getPublicUrl(filePath)

      const url = publicUrlData.publicUrl
      const detectedType = processedFile.type.startsWith('audio/')
        ? 'audio'
        : processedFile.type.startsWith('image/')
          ? 'photo'
          : form.surprise_type

      setForm((prev) => ({
        ...prev,
        media_url: url,
        surprise_type: detectedType,
      }))
    } catch (err) {
      setErrorMsg(`No se pudo subir el archivo: ${err.message}`)
    } finally {
      setUploading(false)
    }
  }

  async function handleSaveDay(e) {
    e.preventDefault()
    if (!selectedDay) return

    setSaving(true)
    setErrorMsg('')

    const { data, error } = await supabase
      .from('advent_days')
      .update({
        title: form.title,
        message: form.message,
        surprise_type: form.surprise_type,
        media_url: form.media_url || null,
        voucher_text: form.voucher_text || null,
        updated_at: new Date().toISOString(),
      })
      .eq('day_number', selectedDay.day_number)
      .select()
      .single()

    if (error) {
      setErrorMsg(`Error guardando: ${error.message}`)
    } else {
      setDays((prev) =>
        prev.map((item) => (item.day_number === selectedDay.day_number ? data : item))
      )
      setSelectedDay(data)
    }
    setSaving(false)
  }

  async function handleRedeemVoucher() {
    if (!selectedDay || selectedDay.voucher_redeemed) return

    const { data, error } = await supabase
      .from('advent_days')
      .update({ voucher_redeemed: true })
      .eq('day_number', selectedDay.day_number)
      .select()
      .single()

    if (!error && data) {
      setDays((prev) =>
        prev.map((item) => (item.day_number === selectedDay.day_number ? data : item))
      )
      setSelectedDay(data)
    }
  }

  function renderTypeIcon(type) {
    switch (type) {
      case 'photo':
        return <ImageIcon className="w-4 h-4" />
      case 'audio':
        return <Music className="w-4 h-4" />
      case 'voucher':
        return <Ticket className="w-4 h-4" />
      default:
        return <Mail className="w-4 h-4" />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-950 via-red-950 to-stone-950 text-amber-50">
      <header className="max-w-6xl mx-auto px-4 pt-8 pb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-200 text-xs font-medium mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Calendario de Adviento · 1 al 24 de Diciembre
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            24 Días de Sorpresas para Ti
          </h1>
          <p className="text-rose-200/80 text-sm mt-1">
            Cada día guarda un detalle especial: cartas, fotos y audios para escuchar cuando quieras.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setPreviewAll((v) => !v)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium border transition cursor-pointer ${
              previewAll
                ? 'bg-amber-400 text-stone-950 border-amber-300'
                : 'bg-white/10 text-amber-100 border-white/15 hover:bg-white/15'
            }`}
          >
            <Eye className="w-4 h-4" />
            {previewAll ? 'Vista previa: ON' : 'Vista previa'}
          </button>

          <button
            onClick={() => setEditMode((v) => !v)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium border transition cursor-pointer ${
              editMode
                ? 'bg-emerald-400 text-stone-950 border-emerald-300'
                : 'bg-white/10 text-amber-100 border-white/15 hover:bg-white/15'
            }`}
          >
            <Edit3 className="w-4 h-4" />
            {editMode ? 'Editando días' : 'Modo editor'}
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pb-14">
        {errorMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-500/20 border border-red-400/40 text-red-100 text-sm">
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
            {Array.from({ length: 24 }).map((_, i) => (
              <div
                key={i}
                className="h-32 sm:h-36 rounded-2xl bg-white/5 animate-pulse border border-white/10"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
            {days.map((day) => {
              const unlocked = isDayUnlocked(day)
              return (
                <button
                  key={day.day_number}
                  onClick={() => handleOpenDay(day)}
                  disabled={!unlocked}
                  className={`group relative h-32 sm:h-36 rounded-2xl p-4 text-left flex flex-col justify-between border transition-all ${
                    unlocked
                      ? day.is_opened
                        ? 'bg-amber-100/15 border-amber-300/40 hover:bg-amber-100/25 cursor-pointer'
                        : 'bg-gradient-to-br from-rose-700/70 to-amber-700/50 border-amber-300/50 hover:scale-[1.02] cursor-pointer shadow-lg shadow-black/25'
                      : 'bg-stone-900/60 border-white/10 opacity-65 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl sm:text-3xl font-extrabold text-amber-200">
                      {day.day_number}
                    </span>
                    {unlocked ? (
                      <span className="p-1.5 rounded-lg bg-black/25 text-amber-200">
                        {renderTypeIcon(day.surprise_type)}
                      </span>
                    ) : (
                      <Lock className="w-4 h-4 text-rose-200/60" />
                    )}
                  </div>

                  <div>
                    <p className="text-xs sm:text-sm font-semibold text-white line-clamp-1">
                      {unlocked ? day.title : `${day.day_number} de diciembre`}
                    </p>
                    <p className="text-[11px] text-rose-200/75 mt-0.5">
                      {!unlocked
                        ? 'Aún bloqueado'
                        : day.is_opened
                          ? 'Abierto'
                          : '¡Listo para abrir!'}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </main>

      {selectedDay && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-stone-900 border border-amber-200/20 p-5 sm:p-6 text-amber-50 shadow-2xl">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-amber-300 font-semibold">
                  Día {selectedDay.day_number} · {selectedDay.unlock_date}
                </span>
                <h2 className="text-2xl font-bold text-white mt-0.5">
                  {editMode ? `Editar Día ${selectedDay.day_number}` : selectedDay.title}
                </h2>
              </div>
              <button
                onClick={() => setSelectedDay(null)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editMode ? (
              <form onSubmit={handleSaveDay} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-rose-200 mb-1">
                    Título de la sorpresa
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full rounded-xl bg-stone-800 border border-white/15 px-3.5 py-2 text-sm text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-rose-200 mb-1">
                    Tipo de sorpresa
                  </label>
                  <select
                    value={form.surprise_type}
                    onChange={(e) => setForm({ ...form, surprise_type: e.target.value })}
                    className="w-full rounded-xl bg-stone-800 border border-white/15 px-3.5 py-2 text-sm text-white"
                  >
                    <option value="letter">Carta / Mensaje</option>
                    <option value="photo">Foto</option>
                    <option value="audio">Audio / Nota de voz</option>
                    <option value="voucher">Vale especial</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-rose-200 mb-1">
                    Mensaje o dedicatoria
                  </label>
                  <textarea
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full rounded-xl bg-stone-800 border border-white/15 px-3.5 py-2 text-sm text-white"
                    required
                  />
                </div>

                {(form.surprise_type === 'photo' || form.surprise_type === 'audio') && (
                  <div className="p-3.5 rounded-2xl bg-stone-800/80 border border-white/10 space-y-3">
                    <label className="block text-xs font-medium text-amber-200">
                      Subir foto o audio a Supabase Storage (`advent-media`)
                    </label>
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-400 text-stone-950 text-xs font-semibold cursor-pointer hover:bg-amber-300">
                      <Upload className="w-4 h-4" />
                      {uploading ? 'Subiendo archivo...' : 'Seleccionar archivo'}
                      <input
                        type="file"
                        accept="image/*,audio/*"
                        onChange={handleFileUpload}
                        disabled={uploading}
                        className="hidden"
                      />
                    </label>

                    <input
                      type="url"
                      placeholder="O pega aquí una URL directa de foto/audio"
                      value={form.media_url}
                      onChange={(e) => setForm({ ...form, media_url: e.target.value })}
                      className="w-full rounded-xl bg-stone-900 border border-white/15 px-3 py-2 text-xs text-white"
                    />
                  </div>
                )}

                {form.surprise_type === 'voucher' && (
                  <div>
                    <label className="block text-xs font-medium text-rose-200 mb-1">
                      Texto del vale (ej. "Vale por una cena o postre favorito")
                    </label>
                    <input
                      type="text"
                      value={form.voucher_text}
                      onChange={(e) => setForm({ ...form, voucher_text: e.target.value })}
                      className="w-full rounded-xl bg-stone-800 border border-white/15 px-3.5 py-2 text-sm text-white"
                    />
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedDay(null)}
                    className="px-4 py-2 rounded-xl bg-white/10 text-sm cursor-pointer"
                  >
                    Cerrar
                  </button>
                  <button
                    type="submit"
                    disabled={saving || uploading}
                    className="px-4 py-2 rounded-xl bg-emerald-400 text-stone-950 font-semibold text-sm cursor-pointer disabled:opacity-50"
                  >
                    {saving ? 'Guardando...' : 'Guardar día'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                {selectedDay.media_url && selectedDay.surprise_type === 'photo' && (
                  <div className="rounded-2xl overflow-hidden bg-stone-950 border border-white/10">
                    <img
                      src={selectedDay.media_url}
                      alt={selectedDay.title}
                      className="w-full max-h-80 object-cover"
                    />
                  </div>
                )}

                {selectedDay.media_url && selectedDay.surprise_type === 'audio' && (
                  <div className="p-4 rounded-2xl bg-stone-800/90 border border-amber-300/20">
                    <p className="text-xs text-amber-200 mb-2 font-medium">
                      Audio del día
                    </p>
                    <audio controls src={selectedDay.media_url} className="w-full" />
                  </div>
                )}

                <p className="text-rose-100 whitespace-pre-line leading-relaxed text-sm sm:text-base">
                  {selectedDay.message}
                </p>

                {selectedDay.surprise_type === 'voucher' && selectedDay.voucher_text && (
                  <div className="p-4 rounded-2xl bg-amber-400/15 border border-amber-300/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-amber-300 font-semibold">
                        Vale especial
                      </p>
                      <p className="text-white font-semibold mt-0.5">
                        {selectedDay.voucher_text}
                      </p>
                    </div>
                    <button
                      onClick={handleRedeemVoucher}
                      disabled={selectedDay.voucher_redeemed}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 cursor-pointer ${
                        selectedDay.voucher_redeemed
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 cursor-default'
                          : 'bg-amber-400 text-stone-950 hover:bg-amber-300'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {selectedDay.voucher_redeemed ? 'Canjeado' : 'Canjear vale'}
                    </button>
                  </div>
                )}

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => setSelectedDay(null)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-medium cursor-pointer"
                  >
                    <Gift className="w-4 h-4" />
                    Listo
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
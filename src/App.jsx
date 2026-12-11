import { useEffect, useState } from 'react'
import {
  Gift,
  Lock,
  Image as ImageIcon,
  Music,
  Mail,
  Ticket,
  Gamepad2,
  Edit3,
  Eye,
  X,
  Upload,
  CheckCircle2,
  Sparkles,
} from 'lucide-react'
import { supabase } from './supabase'
import { COLLAGE_TILES, MINIGAME_OPTIONS, TONE_CLASSES } from './config/calendarConfig'
import { compressImage } from './utils/compressImage'
import VintageMotif from './components/VintageMotif'
import SleighRaceMiniGame from './components/SleighRaceMiniGame'
import CatchGiftsMiniGame from './components/CatchGiftsMiniGame'
import FirstMeetWalkGame from './components/FirstMeetWalkGame'

const EDITOR_PIN = import.meta.env.VITE_EDITOR_PIN || ''
const DEFAULT_GAME_ID = MINIGAME_OPTIONS[0]?.id || 'catch_gifts'

function getIsAdminHash() {
  return window.location.hash.replace(/^#\/?|\/+$/g, '').toLowerCase() === 'admin'
}

function renderMiniGameById(gameId) {
  switch (gameId) {
    case 'catch_gifts':
      return <CatchGiftsMiniGame />
    case 'sleigh_race':
      return <SleighRaceMiniGame />
    case 'first_meet_walk':
      return <FirstMeetWalkGame />
    default:
      return null
  }
}

export default function App() {
  const [adminHashActive, setAdminHashActive] = useState(getIsAdminHash)

  const [days, setDays] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDay, setSelectedDay] = useState(null)
  const [editMode, setEditMode] = useState(false)
  const [previewAll, setPreviewAll] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const [editorUnlocked, setEditorUnlocked] = useState(
    () => sessionStorage.getItem('advent_editor_ok') === 'true'
  )
  const [pinModalOpen, setPinModalOpen] = useState(false)
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState('')

  const [form, setForm] = useState({
    title: '',
    message: '',
    surprise_type: 'letter',
    media_url: '',
    voucher_text: '',
    game_id: DEFAULT_GAME_ID,
  })

  useEffect(() => {
    function handleHashChange() {
      setAdminHashActive(getIsAdminHash())
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  useEffect(() => {
    if (!adminHashActive) {
      setEditMode(false)
      setPreviewAll(false)
      setPinModalOpen(false)
      return
    }

    if (editorUnlocked) {
      setEditMode(true)
    } else {
      setPinInput('')
      setPinError('')
      setPinModalOpen(true)
    }
  }, [adminHashActive, editorUnlocked])

  useEffect(() => {
    fetchDays()
  }, [])

  function handlePinSubmit(e) {
    e.preventDefault()
    if (!EDITOR_PIN) {
      setPinError('Falta configurar VITE_EDITOR_PIN en el entorno')
      return
    }
    if (pinInput === EDITOR_PIN) {
      sessionStorage.setItem('advent_editor_ok', 'true')
      setEditorUnlocked(true)
      setEditMode(true)
      setPinModalOpen(false)
    } else {
      setPinError('Clave incorrecta')
    }
  }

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
    if (adminHashActive && editorUnlocked && (previewAll || editMode)) return true
    const now = new Date()
    const unlock = new Date(`${day.unlock_date}T00:00:00`)
    return now >= unlock
  }

  async function handleOpenDay(day) {
    if (!isDayUnlocked(day)) return

    const matchedGame = MINIGAME_OPTIONS.find((g) => g.id === day.voucher_text)

    setSelectedDay(day)
    setForm({
      title: day.title || '',
      message: day.message || '',
      surprise_type: day.surprise_type || 'letter',
      media_url: day.media_url || '',
      voucher_text: day.surprise_type === 'voucher' ? day.voucher_text || '' : '',
      game_id:
        day.surprise_type === 'game'
          ? matchedGame?.id || DEFAULT_GAME_ID
          : DEFAULT_GAME_ID,
    })

    if (!day.is_opened && !(adminHashActive && editorUnlocked && editMode)) {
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

    const nextVoucherText =
      form.surprise_type === 'game'
        ? form.game_id || DEFAULT_GAME_ID
        : form.surprise_type === 'voucher'
          ? form.voucher_text || null
          : null

    const { data, error } = await supabase
      .from('advent_days')
      .update({
        title: form.title,
        message: form.message,
        surprise_type: form.surprise_type,
        media_url: form.media_url || null,
        voucher_text: nextVoucherText,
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

  function renderTypeIcon(type, isOpened = true) {
    if (!isOpened) {
      return <span className="text-[11px] leading-none select-none">✨</span>
    }

    switch (type) {
      case 'photo':
        return <ImageIcon className="w-3.5 h-3.5" />
      case 'audio':
        return <Music className="w-3.5 h-3.5" />
      case 'voucher':
        return <Ticket className="w-3.5 h-3.5" />
      case 'game':
        return <Gamepad2 className="w-3.5 h-3.5" />
      default:
        return <Mail className="w-3.5 h-3.5" />
    }
  }

  const daysByNumber = new Map(days.map((d) => [d.day_number, d]))

  const activeGameId =
    selectedDay?.surprise_type === 'game'
      ? selectedDay.voucher_text || DEFAULT_GAME_ID
      : selectedDay?.day_number === 7
        ? 'catch_gifts'
        : null

  return (
    <div className="min-h-screen bg-[#f4f1ea] text-[#352920]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-5 pb-12">
        {errorMsg && (
          <div className="mb-4 p-3.5 rounded-2xl bg-[#b83b36] text-white text-sm font-medium">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Columna lateral / cabecera estilo póster vintage */}
          <aside className="lg:col-span-3 flex flex-col justify-between gap-3.5 lg:sticky lg:top-5 min-w-0">
            <div className="space-y-0.5 min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#6d5d50]">
                1 al 24 de Diciembre
              </p>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight uppercase text-[#241c17] leading-none">
                CALENDARIO DE
              </h1>
              <div className="flex items-baseline gap-2 flex-wrap">
                <p className="font-serif italic text-4xl sm:text-5xl lg:text-4xl xl:text-5xl font-bold text-[#b83b36] leading-none">
                  adviento
                </p>
                <p className="text-4xl sm:text-5xl lg:text-4xl xl:text-5xl font-black tracking-tight text-[#f2b5c4] leading-none shrink-0 drop-shadow-[0_1px_0_rgba(53,41,32,0.18)]">
                  2026
                </p>
              </div>
              <p className="text-xs text-[#6d5d50] pt-1 leading-snug">
                Miauuu :3 cada casilla guarda una sorpresa para que puedas abrir día a día ‧₊˚🎄✩ ₊˚🦌⊹♡
              </p>
            </div>

            {adminHashActive && editorUnlocked && (
              <div className="flex flex-wrap lg:flex-col gap-2">
                <button
                  onClick={() => setPreviewAll((v) => !v)}
                  className={`flex-1 lg:flex-none inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${
                    previewAll
                      ? 'bg-[#3d5c52] text-[#f4f1ea] border-[#3d5c52]'
                      : 'bg-[#ebe6dc] text-[#352920] border-[#d6cfc2] hover:bg-[#e2dbd0]'
                  }`}
                >
                  <Eye className="w-4 h-4" />
                  {previewAll ? 'Vista previa: ON' : 'Vista previa'}
                </button>

                <button
                  onClick={() => setEditMode((v) => !v)}
                  className={`flex-1 lg:flex-none inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${
                    editMode
                      ? 'bg-[#b83b36] text-white border-[#b83b36]'
                      : 'bg-[#ebe6dc] text-[#352920] border-[#d6cfc2] hover:bg-[#e2dbd0]'
                  }`}
                >
                  <Edit3 className="w-4 h-4" />
                  {editMode ? 'Editando días' : 'Modo editor'}
                </button>
              </div>
            )}

            {/* Árbol decorativo inferior en escritorio */}
            <div className="hidden lg:flex flex-col items-center pt-2 select-none">
              <div className="w-0 h-0 border-l-[65px] border-l-transparent border-r-[65px] border-r-transparent border-b-[95px] border-b-[#9aa68a]" />
              <div className="w-0 h-0 -mt-9 border-l-[85px] border-l-transparent border-r-[85px] border-r-transparent border-b-[115px] border-b-[#9aa68a]" />
              <div className="w-0 h-0 -mt-11 border-l-[105px] border-l-transparent border-r-[105px] border-r-transparent border-b-[135px] border-b-[#9aa68a]" />
              <div className="w-6 h-9 bg-[#48665b] rounded-b-sm" />
            </div>
          </aside>

          {/* Collage compacto de 24 días (móvil 2 cols con bloques grandes/pequeños, PC 6 cols con grid-flow-dense) */}
          <main className="lg:col-span-9">
            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-6 gap-2 sm:gap-2.5">
                {Array.from({ length: 24 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-24 rounded-2xl bg-[#e7e1d6] animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-6 grid-flow-dense auto-rows-[96px] sm:auto-rows-[108px] lg:auto-rows-[116px] gap-2 sm:gap-2.5">
                {COLLAGE_TILES.map(([dayNum, spanClasses, tone, motif, numPos, isLarge]) => {
                  const day = daysByNumber.get(dayNum)
                  if (!day) return null

                  const unlocked = isDayUnlocked(day)
                  const toneClass = TONE_CLASSES[tone] || TONE_CLASSES.sand

                  return (
                    <button
                      key={day.day_number}
                      onClick={() => handleOpenDay(day)}
                      disabled={!unlocked}
                      className={`group relative rounded-2xl p-2.5 sm:p-3 border flex flex-col justify-between transition-all h-full ${spanClasses} ${toneClass} ${
                        unlocked
                          ? 'hover:-translate-y-0.5 hover:shadow-md cursor-pointer'
                          : 'opacity-80 cursor-not-allowed'
                      }`}
                    >
                      {/* Fila superior */}
                      <div className="w-full flex items-center justify-between gap-1">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full transition-colors ${
                            !unlocked
                              ? 'bg-black/10'
                              : day.is_opened
                                ? 'bg-[#dcd7cd]/90 text-[#595249] border border-[#c7c0b4]'
                                : 'bg-[#3c8d5c] text-[#fffdf9] border border-[#2f754a] shadow-2xs'
                          }`}
                        >
                          {unlocked ? (
                            <>
                              {renderTypeIcon(day.surprise_type, day.is_opened)}
                              <span>{day.is_opened ? 'Abierto' : 'Listo'}</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3" />
                              <span>{day.day_number} Dic</span>
                            </>
                          )}
                        </span>

                        {numPos === 'top-right' && (
                          <span className="text-xl sm:text-2xl font-black leading-none">
                            {day.day_number}
                          </span>
                        )}
                      </div>

                      {numPos === 'top-left' && (
                        <div className="w-full flex justify-start">
                          <span className="text-xl sm:text-2xl font-black leading-none">
                            {day.day_number}
                          </span>
                        </div>
                      )}

                      {/* Motivo central */}
                      <div className="my-auto flex items-center justify-center">
                        <VintageMotif motif={motif} isLarge={isLarge} />
                      </div>

                      {/* Fila inferior */}
                      <div className="w-full flex items-end justify-between gap-1.5">
                        {numPos === 'bottom-left' && (
                          <span className="text-xl sm:text-2xl font-black leading-none shrink-0">
                            {day.day_number}
                          </span>
                        )}

                        <span className="text-[11px] font-semibold truncate opacity-85 text-left flex-1">
                          {unlocked ? day.title : ''}
                        </span>

                        {numPos === 'bottom-right' && (
                          <span
                            className={`font-black leading-none shrink-0 ${
                              isLarge ? 'text-2xl sm:text-4xl' : 'text-xl sm:text-2xl'
                            }`}
                          >
                            {day.day_number}
                          </span>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Modal de PIN para #/admin */}
      {pinModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#241c17]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handlePinSubmit}
            className="w-full max-w-sm rounded-3xl bg-[#f4f1ea] border-2 border-[#cfc4b4] p-6 text-[#352920] shadow-2xl space-y-4"
          >
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#b83b36]">
                Acceso privado
              </span>
              <h2 className="text-xl font-black text-[#241c17]">Clave de editor</h2>
              <p className="text-xs text-[#6d5d50] mt-1">
                Ingresa tu PIN para administrar las sorpresas del calendario.
              </p>
            </div>

            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Escribe tu clave..."
              autoFocus
              className="w-full rounded-2xl bg-white border border-[#cfc4b4] px-3.5 py-2 text-sm text-[#241c17] focus:outline-none focus:border-[#b83b36]"
              required
            />

            {pinError && (
              <p className="text-xs font-bold text-[#b83b36]">{pinError}</p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setPinModalOpen(false)
                  window.location.hash = ''
                  setAdminHashActive(false)
                  setEditMode(false)
                }}
                className="px-4 py-2 rounded-2xl bg-[#e5dfd3] text-[#352920] text-xs font-bold cursor-pointer"
              >
                Ir al calendario
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-2xl bg-[#3d5c52] text-[#f4f1ea] text-xs font-bold cursor-pointer"
              >
                Entrar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal de sorpresa o edición */}
      {selectedDay && (
        <div className="fixed inset-0 z-50 bg-[#241c17]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-[#f4f1ea] border-2 border-[#cfc4b4] p-5 sm:p-6 text-[#352920] shadow-2xl">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <span className="inline-flex items-center gap-1 text-xs uppercase tracking-wider text-[#b83b36] font-extrabold">
                  <Sparkles className="w-3.5 h-3.5" />
                  Día {selectedDay.day_number} · {selectedDay.unlock_date}
                </span>
                <h2 className="text-2xl font-black text-[#241c17] mt-0.5">
                  {adminHashActive && editorUnlocked && editMode
                    ? `Editar Día ${selectedDay.day_number}`
                    : selectedDay.title}
                </h2>
              </div>
              <button
                onClick={() => setSelectedDay(null)}
                className="p-2 rounded-2xl bg-[#e5dfd3] hover:bg-[#d8d0c1] text-[#352920] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {adminHashActive && editorUnlocked && editMode ? (
              <form onSubmit={handleSaveDay} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#4a3b31] mb-1">
                    Título de la sorpresa
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full rounded-2xl bg-white border border-[#cfc4b4] px-3.5 py-2 text-sm text-[#241c17] focus:outline-none focus:border-[#b83b36]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#4a3b31] mb-1">
                    Tipo de sorpresa
                  </label>
                  <select
                    value={form.surprise_type}
                    onChange={(e) => {
                      const nextType = e.target.value
                      setForm((prev) => ({
                        ...prev,
                        surprise_type: nextType,
                        game_id: nextType === 'game' ? prev.game_id || DEFAULT_GAME_ID : prev.game_id,
                      }))
                    }}
                    className="w-full rounded-2xl bg-white border border-[#cfc4b4] px-3.5 py-2 text-sm text-[#241c17] focus:outline-none focus:border-[#b83b36]"
                  >
                    <option value="letter">Carta / Mensaje</option>
                    <option value="photo">Foto</option>
                    <option value="audio">Audio / Nota de voz</option>
                    <option value="voucher">Vale especial</option>
                    <option value="game">Juego</option>
                  </select>
                </div>

                {form.surprise_type === 'game' && (
                  <div className="p-4 rounded-2xl bg-white border border-[#cfc4b4] space-y-1.5">
                    <label className="block text-xs font-bold text-[#3d5c52]">
                      Seleccionar juego
                    </label>
                    <select
                      value={form.game_id}
                      onChange={(e) => setForm({ ...form, game_id: e.target.value })}
                      className="w-full rounded-2xl bg-[#f4f1ea] border border-[#cfc4b4] px-3.5 py-2 text-sm font-medium text-[#241c17] focus:outline-none focus:border-[#3d5c52]"
                    >
                      {MINIGAME_OPTIONS.map((game) => (
                        <option key={game.id} value={game.id}>
                          {game.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#4a3b31] mb-1">
                    Mensaje o dedicatoria
                  </label>
                  <textarea
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full rounded-2xl bg-white border border-[#cfc4b4] px-3.5 py-2 text-sm text-[#241c17] focus:outline-none focus:border-[#b83b36]"
                    required
                  />
                </div>

                {(form.surprise_type === 'photo' || form.surprise_type === 'audio') && (
                  <div className="p-4 rounded-2xl bg-white border border-dashed border-[#3d5c52] space-y-3">
                    <label className="block text-xs font-bold text-[#3d5c52]">
                      Subir foto o audio a Supabase Storage (`advent-media`)
                    </label>
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#3d5c52] text-[#f4f1ea] text-xs font-bold cursor-pointer hover:bg-[#314b43]">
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
                      className="w-full rounded-xl bg-[#f4f1ea] border border-[#cfc4b4] px-3 py-2 text-xs text-[#241c17]"
                    />
                  </div>
                )}

                {form.surprise_type === 'voucher' && (
                  <div>
                    <label className="block text-xs font-bold text-[#4a3b31] mb-1">
                      Texto del vale (ej. "Vale por un helado o cena juntos")
                    </label>
                    <input
                      type="text"
                      value={form.voucher_text}
                      onChange={(e) => setForm({ ...form, voucher_text: e.target.value })}
                      className="w-full rounded-2xl bg-white border border-[#cfc4b4] px-3.5 py-2 text-sm text-[#241c17]"
                    />
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedDay(null)}
                    className="px-4 py-2 rounded-2xl bg-[#e5dfd3] text-[#352920] font-bold text-sm cursor-pointer"
                  >
                    Cerrar
                  </button>
                  <button
                    type="submit"
                    disabled={saving || uploading}
                    className="px-5 py-2 rounded-2xl bg-[#3d5c52] hover:bg-[#314b43] text-[#f4f1ea] font-bold text-sm cursor-pointer disabled:opacity-50"
                  >
                    {saving ? 'Guardando...' : 'Guardar día'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                {selectedDay.media_url && selectedDay.surprise_type === 'photo' && (
                  <div className="bg-white p-3 pb-4 rounded-2xl shadow-sm border border-[#e3dcd0]">
                    <img
                      src={selectedDay.media_url}
                      alt={selectedDay.title}
                      className="w-full max-h-80 object-cover rounded-xl"
                    />
                    <p className="text-center font-serif italic text-sm text-[#6d5d50] mt-2">
                      {selectedDay.title}
                    </p>
                  </div>
                )}

                {selectedDay.media_url && selectedDay.surprise_type === 'audio' && (
                  <div className="p-4 rounded-2xl bg-white border border-[#cfc4b4]">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#3d5c52] mb-2">
                      Audio del día
                    </p>
                    <audio controls src={selectedDay.media_url} className="w-full" />
                  </div>
                )}

                <div className="p-4 rounded-2xl bg-white border border-[#e3dcd0]">
                  <p className="text-[#352920] whitespace-pre-line leading-relaxed text-sm sm:text-base">
                    {selectedDay.message}
                  </p>
                </div>

                {activeGameId && renderMiniGameById(activeGameId)}

                {selectedDay.surprise_type === 'voucher' && selectedDay.voucher_text && (
                  <div className="p-4 rounded-2xl bg-[#f2b5c4]/40 border border-[#e49cb0] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#b83b36] font-extrabold">
                        Vale especial
                      </p>
                      <p className="text-[#241c17] font-bold mt-0.5">
                        {selectedDay.voucher_text}
                      </p>
                    </div>
                    <button
                      onClick={handleRedeemVoucher}
                      disabled={selectedDay.voucher_redeemed}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer ${
                        selectedDay.voucher_redeemed
                          ? 'bg-[#3d5c52]/15 text-[#3d5c52] border border-[#3d5c52]/30 cursor-default'
                          : 'bg-[#b83b36] text-white hover:bg-[#a3312c]'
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
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#b83b36] hover:bg-[#a3312c] text-white text-sm font-bold cursor-pointer"
                  >
                    <Gift className="w-4 h-4" />
                    Cerrar sorpresa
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
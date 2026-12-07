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
  Play,
  RotateCcw,
  Trophy,
} from 'lucide-react'
import { supabase } from './supabase'

const EDITOR_PIN = import.meta.env.VITE_EDITOR_PIN || ''

function getIsAdminHash() {
  return window.location.hash.replace(/^#\/?|\/+$/g, '').toLowerCase() === 'admin'
}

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

// Orden visual y tamaños variados (grandes y pequeños) tanto en celular como en PC
// Sin col-start/row-start fijos para evitar superposiciones; grid-flow-dense encaja todo limpio
const COLLAGE_TILES = [
  [1, 'col-span-2', 'sand', 'sleigh', 'top-right', false],
  [2, '', 'pink', 'mittens', 'bottom-left', false],
  [15, '', 'red', 'starburst', 'bottom-right', false],
  [4, 'row-span-2', 'pink', 'reindeer-blue', 'top-right', false],
  [5, '', 'sage', 'bell', 'top-right', false],
  [20, '', 'pink', 'parcel', 'bottom-left', false],
  [11, 'row-span-2', 'pine', 'snowman', 'top-left', false],
  [7, '', 'red', 'shooting-star', 'bottom-left', false],
  [14, 'col-span-2', 'sage', 'snowman-mini', 'bottom-left', false],
  [8, '', 'pine', 'santa-face', 'bottom-left', false],
  [10, '', 'red', 'pine-line', 'top-left', false],
  [12, 'col-span-2', 'pink', 'three-months', 'top-right', false],
  [13, 'row-span-2', 'red', 'hoho-stack', 'top-right', false],
  [17, '', 'sand', 'gingerbread', 'top-right', false],
  [3, 'col-span-2', 'sage', 'cat-hat', 'bottom-left', false],
  [23, '', 'pink', 'bow', 'top-right', false],
  [16, '', 'red', 'ornament-ball', 'bottom-left', false],
  [18, '', 'sand', 'sparkle-star', 'top-left', false],
  [9, '', 'pine', 'snow-dots', 'bottom-right', false],
  [19, 'col-span-2', 'sand', 'two-deers', 'top-right', false],
  [6, '', 'pine', 'candy-pair', 'bottom-left', false],
  [21, 'row-span-2', 'sage', 'tree-white', 'bottom-right', false],
  [22, '', 'pink', 'stocking', 'bottom-right', false],
  [24, 'col-span-2 row-span-2', 'sand', 'feliz-navidad', 'bottom-right', true],
]

const TONE_CLASSES = {
  red: 'bg-[#b83b36] hover:bg-[#a3312c] text-[#fff9f2] border-[#9e302b]',
  pink: 'bg-[#f2b5c4] hover:bg-[#e8a3b4] text-[#4b232c] border-[#e49cb0]',
  sage: 'bg-[#a3ad93] hover:bg-[#949f83] text-[#283329] border-[#8f9b7e]',
  pine: 'bg-[#3d5c52] hover:bg-[#334e45] text-[#f4f1ea] border-[#2e473f]',
  sand: 'bg-[#cfc4b4] hover:bg-[#c2b5a3] text-[#3d3128] border-[#bfb29f]',
}

const DAY7_ITEMS = [
  { emoji: '🎁', points: 10, label: '+10' },
  { emoji: '🎁', points: 10, label: '+10' },
  { emoji: '🐱', points: 25, label: '+25' },
  { emoji: '💖', points: 25, label: '+25' },
  { emoji: '🪨', points: -15, label: '-15' },
]

function getDay7Reward(score) {
  if (score >= 200) {
    return {
      tier: 'Premio principal 👑',
      prize: `Comodín especial a elección:\n  1. Te digo "Si" a todo por un día\n  2. Tu escoges todo lo que haremos en una salida a donde ir que comer y yo soy robot 🤖\n  3. Te mando un antojo que elijas por delivery 🍰`,
    }
  }
  if (score >= 100) {
    return {
      tier: 'Segundo premio ✨',
      prize: 'Te consiento toda una tarde en lo que quieras y necesites tu solo me dices que hacer y yo soy robot 🤖',
    }
  }
  if (score >= 1) {
    return {
      tier: 'Tercer premio 🍫',
      prize: 'Te llevo snacks cuando vaya por tu casa.',
    }
  }
  return {
    tier: 'Premio 0 puntos 🎀',
    prize: 'Un cabezazo 🐐',
  }
}

function CatchGiftsMiniGame() {
  const GAME_DURATION = 25
  const [status, setStatus] = useState('idle') // 'idle' | 'playing' | 'finished'
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION)
  const [score, setScore] = useState(0)
  const [activeSlot, setActiveSlot] = useState(null) // { index, emoji, points, label, id }
  const [feedback, setFeedback] = useState('')

  function startGame() {
    setScore(0)
    setTimeLeft(GAME_DURATION)
    setActiveSlot(null)
    setFeedback('')
    setStatus('playing')
  }

  useEffect(() => {
    if (status !== 'playing') return

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          setActiveSlot(null)
          setStatus('finished')
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [status])

  useEffect(() => {
    if (status !== 'playing') return

    function spawnItem() {
      const randomIndex = Math.floor(Math.random() * 9)
      const randomItem = DAY7_ITEMS[Math.floor(Math.random() * DAY7_ITEMS.length)]
      setActiveSlot({
        index: randomIndex,
        ...randomItem,
        id: `${Date.now()}-${Math.random()}`,
      })
    }

    spawnItem()
    const spawner = setInterval(spawnItem, 760)
    return () => clearInterval(spawner)
  }, [status])

  function handleCellTap(index) {
    if (status !== 'playing' || !activeSlot || activeSlot.index !== index) return

    setScore((prev) => Math.max(0, prev + activeSlot.points))
    setFeedback(`${activeSlot.emoji} ${activeSlot.label} pts`)
    setActiveSlot(null)
  }

  const reward = getDay7Reward(score)

  return (
    <div className="p-4 rounded-2xl bg-white border-2 border-[#cfc4b4] space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#b83b36]">
            Minijuego · Día 7
          </p>
          <h3 className="text-base font-black text-[#241c17]">
            ¡Atrapa los regalos! 🎁
          </h3>
        </div>

        <div className="flex items-center gap-2 text-xs font-black">
          <span className="px-2.5 py-1 rounded-full bg-[#f4f1ea] border border-[#cfc4b4] text-[#241c17]">
            ⏱ {timeLeft}s
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#3c8d5c] text-white">
            ⭐ {score} pts
          </span>
        </div>
      </div>

      {status === 'idle' && (
        <div className="space-y-3">
          <p className="text-xs text-[#5d4e42] leading-relaxed">
            Tienes <strong>25 segundos</strong> para tocar los regalos (<strong>+10</strong>) y gatitos/corazones (<strong>+25</strong>). ¡Evita las piedras de carbón (<strong>-15</strong>)!
          </p>
          <div className="rounded-xl bg-[#f4f1ea] border border-[#e3dcd0] p-3 text-xs space-y-1 text-[#352920]">
            <p className="font-bold text-[#241c17]">Premios a ganar:</p>
            <p>• 0 pts: Un cabezazo 🐐</p>
            <p>• 1–99 pts: Snacks :3</p>
            <p>• 100-199 pts: Rafa consentidor</p>
            <p>• 200+ pts: Comodín especial a elección :D</p>
          </div>
          <button
            type="button"
            onClick={startGame}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#b83b36] hover:bg-[#a3312c] text-white text-sm font-bold cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Empezar juego
          </button>
        </div>
      )}

      {status === 'playing' && (
        <div className="space-y-2.5">
          <div className="grid grid-cols-3 gap-2.5 select-none">
            {Array.from({ length: 9 }).map((_, idx) => {
              const hasItem = activeSlot?.index === idx
              return (
                <button
                  key={idx}
                  type="button"
                  onPointerDown={() => handleCellTap(idx)}
                  style={{ touchAction: 'manipulation' }}
                  className={`h-20 sm:h-24 rounded-2xl border flex flex-col items-center justify-center transition-transform active:scale-95 cursor-pointer ${
                    hasItem
                      ? 'bg-[#f4f1ea] border-[#b83b36] shadow-xs'
                      : 'bg-[#f4f1ea]/65 border-[#e3dcd0]'
                  }`}
                >
                  {hasItem ? (
                    <>
                      <span className="text-3xl sm:text-4xl leading-none">
                        {activeSlot.emoji}
                      </span>
                      <span
                        className={`mt-1 text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                          activeSlot.points > 0
                            ? 'bg-[#3c8d5c] text-white'
                            : 'bg-[#352920] text-white'
                        }`}
                      >
                        {activeSlot.label}
                      </span>
                    </>
                  ) : (
                    <span className="text-lg opacity-20">❄️</span>
                  )}
                </button>
              )
            })}
          </div>
          <p className="text-center text-xs font-bold text-[#6d5d50] min-h-4">
            {feedback || '¡Toca rápido antes de que desaparezcan!'}
          </p>
        </div>
      )}

      {status === 'finished' && (
        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-[#f2b5c4]/35 border border-[#e49cb0] space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#b83b36]">
              <Trophy className="w-4 h-4" />
              {reward.tier} · {score} puntos
            </div>
            <p className="text-sm font-black text-[#241c17]">{reward.prize}</p>
            <p className="text-xs text-[#5d4e42]">
              Mándame captura de tu puntaje para anotar tu premio ✨
            </p>
          </div>

          <button
            type="button"
            onClick={startGame}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[#3d5c52] hover:bg-[#314b43] text-[#f4f1ea] text-sm font-bold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Jugar de nuevo
          </button>
        </div>
      )}
    </div>
  )
}

function VintageMotif({ motif, isLarge }) {
  switch (motif) {
    case 'sleigh':
      return <span className="text-3xl sm:text-4xl select-none">🛷</span>
    case 'mittens':
      return <span className="text-2xl sm:text-3xl select-none">🧤</span>
    case 'starburst':
      return <span className="text-2xl sm:text-3xl select-none">✳️</span>
    case 'reindeer-blue':
      return <span className="text-4xl sm:text-5xl select-none">🦌</span>
    case 'bell':
      return <span className="text-2xl sm:text-3xl select-none">🔔</span>
    case 'parcel':
      return <span className="text-2xl sm:text-3xl select-none">📦</span>
    case 'snowman':
      return <span className="text-4xl sm:text-5xl select-none">⛄</span>
    case 'shooting-star':
      return <span className="text-2xl sm:text-3xl select-none">🌠</span>
    case 'snowman-mini':
      return <span className="text-3xl sm:text-4xl select-none">☃️</span>
    case 'santa-face':
      return <span className="text-2xl sm:text-3xl select-none">🎅</span>
    case 'pine-line':
      return <span className="text-2xl sm:text-3xl select-none">🌲</span>
    case 'deer-cute':
      return <span className="text-3xl sm:text-4xl select-none">🦌✨</span>
    case 'hoho-stack':
      return (
        <div className="font-black tracking-tighter text-lg sm:text-2xl leading-none text-[#f4a4b8] select-none text-center">
          <div>HO</div>
          <div>HO</div>
          <div>HO</div>
        </div>
      )
    case 'gingerbread':
      return <span className="text-2xl sm:text-3xl select-none">🍪</span>
    case 'cat-hat':
      return <span className="text-3xl sm:text-4xl select-none">🐱🎄</span>
    case 'bow':
      return <span className="text-2xl sm:text-3xl select-none">🎀</span>
    case 'ornament-ball':
      return <span className="text-2xl sm:text-3xl select-none">🔮</span>
    case 'sparkle-star':
      return <span className="text-2xl sm:text-3xl select-none">✦</span>
    case 'snow-dots':
      return <span className="text-2xl sm:text-3xl select-none">❄️</span>
    case 'two-deers':
      return <span className="text-3xl sm:text-4xl select-none">🦌 🦌</span>
    case 'candy-pair':
      return <span className="text-2xl sm:text-3xl select-none">🍬</span>
    case 'tree-white':
      return <span className="text-2xl sm:text-3xl select-none">🎄</span>
    case 'stocking':
      return <span className="text-2xl sm:text-3xl select-none">🧦</span>
    case 'feliz-navidad':
      return (
        <div className="flex flex-col items-center justify-center text-center gap-1 select-none px-2">
          <span className={isLarge ? 'text-4xl sm:text-6xl' : 'text-3xl sm:text-4xl'}>🎅</span>
          <span
            className={`font-serif italic font-bold text-[#352920] leading-tight ${
              isLarge ? 'text-xl sm:text-3xl' : 'text-base sm:text-lg'
            }`}
          >
            Feliz Navidad
          </span>
        </div>
      )
    case 'three-months':
      return (
        <div className="flex flex-col items-center justify-center gap-1 select-none px-2">
          <div className="flex items-center gap-1.5 text-2xl sm:text-3xl">
            <span>𓆩❤︎𓆪</span>
            <span>≽^• ˕ • ྀི≼</span>
            <span>𓆩❤︎𓆪</span>
          </div>
          <span className="text-[11px] sm:text-xs font-black uppercase tracking-[0.16em] px-2.5 py-0.5 rounded-full bg-[#b83b36] text-[#fff9f2] shadow-2xs">
            3 meses juntos
          </span>
        </div>
      )
    default:
      return <span className="text-2xl sm:text-3xl select-none">✨</span>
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

    setSelectedDay(day)
    setForm({
      title: day.title || '',
      message: day.message || '',
      surprise_type: day.surprise_type || 'letter',
      media_url: day.media_url || '',
      voucher_text: day.voucher_text || '',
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
      default:
        return <Mail className="w-3.5 h-3.5" />
    }
  }

  const daysByNumber = new Map(days.map((d) => [d.day_number, d]))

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
                    onChange={(e) => setForm({ ...form, surprise_type: e.target.value })}
                    className="w-full rounded-2xl bg-white border border-[#cfc4b4] px-3.5 py-2 text-sm text-[#241c17] focus:outline-none focus:border-[#b83b36]"
                  >
                    <option value="letter">Carta / Mensaje</option>
                    <option value="photo">Foto</option>
                    <option value="audio">Audio / Nota de voz</option>
                    <option value="voucher">Vale especial</option>
                  </select>
                </div>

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

                {selectedDay.day_number === 7 && <CatchGiftsMiniGame />}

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
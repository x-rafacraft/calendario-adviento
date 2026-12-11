import { useEffect, useState } from 'react'
import { Play, RotateCcw, Trophy } from 'lucide-react'
import { DAY7_ITEMS, getDay7Reward } from '../config/calendarConfig'

export default function CatchGiftsMiniGame() {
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
            <p className="text-sm font-black text-[#241c17] whitespace-pre-line">
              {reward.prize}
            </p>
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
import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, RotateCcw, Sparkles } from 'lucide-react'

const PAIR_SYMBOLS = [
  '🎁', '❤️', '⭐', '🎄', '❄️', '🧦',
  '🔔', '🕯️', '🍪', '🦌', '☃️', '✨',
  '🧸', '🍬', '🎀', '🛷', '🏠', '🥛',
]

function createDeck() {
  const cards = PAIR_SYMBOLS.flatMap((symbol, pairId) => [
    { id: `${pairId}-a`, pairId, symbol },
    { id: `${pairId}-b`, pairId, symbol },
  ])

  for (let index = cards.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[cards[index], cards[swapIndex]] = [cards[swapIndex], cards[index]]
  }

  return cards
}

export default function MemoryPairsMiniGame({ onFinalMessageShown }) {
  const [cards, setCards] = useState(createDeck)
  const [opened, setOpened] = useState([])
  const [matched, setMatched] = useState([])
  const [moves, setMoves] = useState(0)
  const [phase, setPhase] = useState('playing')
  const timerRef = useRef(null)

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  useEffect(() => {
    if (phase !== 'success') return undefined

    const timer = window.setTimeout(() => setPhase('message'), 2500)
    return () => window.clearTimeout(timer)
  }, [phase])

  useEffect(() => {
    if (phase === 'message') onFinalMessageShown?.()
  }, [phase, onFinalMessageShown])

  function restartGame() {
    window.clearTimeout(timerRef.current)
    setCards(createDeck())
    setOpened([])
    setMatched([])
    setMoves(0)
    setPhase('playing')
  }

  function flipCard(index) {
    if (phase !== 'playing' || opened.length === 2 || opened.includes(index) || matched.includes(cards[index].pairId)) return

    const nextOpened = [...opened, index]
    setOpened(nextOpened)

    if (nextOpened.length !== 2) return

    setMoves((count) => count + 1)
    const [first, second] = nextOpened.map((cardIndex) => cards[cardIndex])

    if (first.pairId === second.pairId) {
      const nextMatched = [...matched, first.pairId]
      setMatched(nextMatched)
      timerRef.current = window.setTimeout(() => {
        setOpened([])
        if (nextMatched.length === PAIR_SYMBOLS.length) setPhase('success')
      }, 500)
      return
    }

    timerRef.current = window.setTimeout(() => setOpened([]), 900)
  }

  return (
    <section className="space-y-3.5 rounded-2xl border-2 border-[#cfc4b4] bg-white p-4">
      <header className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#b83b36]">
            Minijuego · Día 19
          </p>
          <h3 className="text-base font-black text-[#241c17]">Memorama de parejas</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-[#cfc4b4] bg-[#f4f1ea] px-2.5 py-1 text-xs font-black text-[#241c17]">
            {matched.length}/{PAIR_SYMBOLS.length} · {moves} mov.
          </span>
          <button
            type="button"
            onClick={restartGame}
            disabled={phase !== 'playing'}
            aria-label="Reiniciar memorama"
            title="Reiniciar"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#3d5c52] text-white hover:bg-[#314b43] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </header>

      {phase === 'playing' && (
      <div className="grid grid-cols-6 gap-1 sm:gap-2" aria-label="Memorama de dieciocho parejas">
        {cards.map((card, index) => {
          const isVisible = opened.includes(index) || matched.includes(card.pairId)

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => flipCard(index)}
              disabled={isVisible || phase !== 'playing' || opened.length === 2}
              aria-label={isVisible ? `Carta ${card.symbol}` : 'Voltear carta'}
              className={`aspect-square min-h-10 rounded-lg border-2 text-xl transition duration-200 active:scale-95 disabled:cursor-default sm:rounded-xl sm:text-2xl ${
                isVisible
                  ? 'border-[#a3ad93] bg-[#e8eddf]'
                  : 'cursor-pointer border-[#cfc4b4] bg-[#f4f1ea] hover:border-[#b83b36] hover:bg-[#f8e9e7]'
              }`}
            >
              {isVisible ? card.symbol : <Sparkles className="mx-auto h-4 w-4 text-[#b83b36] sm:h-5 sm:w-5" />}
            </button>
          )
        })}
      </div>
      )}

      {phase === 'success' && (
        <div className="space-y-2 py-6 text-center animate-[fade-in_500ms_ease-out_both]" role="status">
          <CheckCircle2 className="mx-auto h-12 w-12 animate-bounce text-[#3d5c52]" />
          <p className="text-xl font-black text-[#241c17]">¡Muy bien, lo lograste!</p>
        </div>
      )}

      {phase === 'message' ? (
        <div className="space-y-3 py-2 text-center animate-[fade-in_500ms_ease-out_both]" role="status">
          <p className="text-sm leading-relaxed text-[#352920]">
            No sabia que existía la felicidad completa, ahora se que existe porque soy completamente feliz estando a tu lado mi amor.
          </p>
          <p className="font-serif text-lg font-bold italic text-[#3d5c52]">
            Te quiero, te adoro, te amo mucho preciosa !!
          </p>
        </div>
      ) : phase === 'playing' ? (
        <p className="text-center text-xs text-[#6d5d50]" aria-live="polite">
          Encuentra las dieciocho parejas volteando dos cartas a la vez.
        </p>
      ) : null}
    </section>
  )
}
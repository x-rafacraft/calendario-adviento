import { useEffect, useRef, useState } from 'react'
import { Check, Lightbulb, LockKeyhole, Search, Sparkles } from 'lucide-react'
import { LOST_STOCKING_ESCAPE_CONFIG } from '../config/minigames'

const { entrance, lock, stockings, stockingCorrectId, stockingClues, stockingHint, finalMessage } = LOST_STOCKING_ESCAPE_CONFIG

const SCENE_ITEMS = [
  { id: 'vela', icon: '🕯️', label: 'Vela' },
  { id: 'tronco', icon: '🪵', label: 'Tronco' },
  { id: 'arbol', icon: '🎄', label: 'Árbol' },
  { id: 'reloj', icon: '🕰️', label: 'Reloj' },
]

export default function LostStockingEscapeMiniGame({ onGameCompleted }) {
  const [phase, setPhase] = useState(1)
  const [showHint, setShowHint] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [feedbackKind, setFeedbackKind] = useState('neutral')
  const [selectedItem, setSelectedItem] = useState(null)
  const [lockDigits, setLockDigits] = useState([0, 0, 0])
  const [selectedStocking, setSelectedStocking] = useState(null)
  const [nextEnabled, setNextEnabled] = useState(false)
  const timerRef = useRef(null)
  const completedRef = useRef(false)

  useEffect(() => {
    setShowHint(false)
  }, [phase])

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  useEffect(() => {
    if (phase !== 4) {
      setNextEnabled(false)
      return undefined
    }

    setNextEnabled(false)
    const timer = window.setTimeout(() => setNextEnabled(true), 2000)
    return () => window.clearTimeout(timer)
  }, [phase])

  useEffect(() => {
    if (phase === 5 && !completedRef.current) {
      completedRef.current = true
      onGameCompleted?.()
    }
  }, [phase, onGameCompleted])

  function advance(nextPhase) {
    setFeedbackKind('success')
    setFeedback(nextPhase === 4 ? '¡Encontraste la media perdida!' : '¡Correcto! Avanzas al siguiente paso.')
    if (timerRef.current) window.clearTimeout(timerRef.current)

    timerRef.current = window.setTimeout(() => {
      setPhase(nextPhase)
      setFeedback('')
      setFeedbackKind('neutral')
    }, 650)
  }

  function selectSceneItem(item) {
    setSelectedItem(item.id)
    if (item.id !== entrance.clueItem) {
      setFeedbackKind('error')
      setFeedback('Ese objeto no guarda la pista. Revisa los demás.')
      return
    }
    setShowHint(false)
    setFeedbackKind('success')
    setFeedback('Encontraste una nota pegada al reloj.')
  }

  function answerEntrance(option) {
    if (selectedItem !== entrance.clueItem) return
    if (option.correct) advance(2)
    else {
      setFeedbackKind('error')
      setFeedback('Esa respuesta no completa el acertijo.')
    }
  }

  function changeDigit(index, change) {
    setLockDigits((digits) => {
      const next = [...digits]
      next[index] = (next[index] + change + 10) % 10
      return next
    })
  }

  function openLock() {
    const correct = lockDigits.every((digit, index) => digit === lock.code[index])
    if (correct) advance(3)
    else {
      setFeedbackKind('error')
      setFeedback('El candado no abre. Revisa las pistas y prueba de nuevo.')
    }
  }

  function chooseStocking(stocking) {
    setSelectedStocking(stocking.id)
    if (stocking.id === stockingCorrectId) advance(4)
    else {
      setFeedbackKind('error')
      setFeedback('Esa media no cumple todas las pistas.')
    }
  }

  const foundClueItem = selectedItem === entrance.clueItem
  const entranceHintText = foundClueItem
    ? entrance.hint
    : (entrance.searchHint ?? 'Revisa los objetos de la escena para encontrar dónde escondieron la nota.')

  const hintText = phase === 1 ? entranceHintText : phase === 2 ? lock.hint : stockingHint
  const progressPhase = Math.min(phase, 3)

  return (
    <section className="space-y-3.5 rounded-2xl border-2 border-[#cfc4b4] bg-white p-3.5 sm:p-4">
      <header className="space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#b83b36]">Minijuego · Día 22</p>
            <h3 className="text-base font-black text-[#241c17]">La Media Perdida 🧦</h3>
          </div>
          {phase < 4 && (
            <button
              type="button"
              onClick={() => setShowHint((value) => !value)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#d6cfc2] bg-[#f4f1ea] px-2.5 py-2 text-xs font-bold text-[#5d4e42]"
            >
              <Lightbulb className="h-3.5 w-3.5 text-[#b88736]" /> Ver pista
            </button>
          )}
        </div>

        {phase < 4 && (
          <div>
            <div className="mb-1 flex justify-between text-[11px] font-bold text-[#5d4e42]">
              <span>Reto {progressPhase} / 3</span>
              <span>{Math.round((progressPhase / 3) * 100)}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[#eee8dd]">
              <div
                className="h-full rounded-full bg-[#b83b36] transition-[width] duration-500"
                style={{ width: `${(progressPhase / 3) * 100}%` }}
              />
            </div>
          </div>
        )}

        {showHint && phase < 4 && (
          <p className="rounded-xl border border-[#d0a84f]/40 bg-[#fff7df] px-3 py-2 text-xs text-[#6d5d50]">
            💡 {hintText}
          </p>
        )}
      </header>

      {phase === 1 && (
        <div className="space-y-3 animate-[fade-in_350ms_ease-out_both]">
          <p className="text-sm font-semibold text-[#352920]">La media no aparece. Toca los objetos para buscar una nota.</p>
          <div className="grid grid-cols-4 gap-2 rounded-2xl border border-[#d8e2d5] bg-[#edf4eb] p-3">
            {SCENE_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectSceneItem(item)}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border ${
                  selectedItem === item.id ? 'border-[#b83b36] bg-[#fff7f4]' : 'border-[#e3dcd0] bg-white/90'
                }`}
              >
                <span className="text-2xl">{item.icon}</span>
                <span className="text-[10px] font-bold text-[#5d4e42]">{item.label}</span>
              </button>
            ))}
          </div>
          {foundClueItem && (
            <div className="space-y-2 rounded-xl border border-[#e49cb0] bg-[#fff7f4] p-3">
              <p className="text-sm font-bold text-[#352920]">{entrance.question}</p>
              <div className="grid gap-2">
                {entrance.options.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => answerEntrance(option)}
                    className="rounded-xl border border-[#e3dcd0] bg-white px-3 py-2 text-left text-xs font-bold text-[#352920]"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {phase === 2 && (
        <div className="space-y-3 animate-[fade-in_350ms_ease-out_both]">
          <div className="flex items-center gap-2 text-sm font-bold text-[#352920]">
            <LockKeyhole className="h-5 w-5 text-[#b83b36]" /> Candado de 3 dígitos
          </div>
          <div className="space-y-1 rounded-xl border border-[#e3dcd0] bg-[#f8f5ef] p-3">
            {lock.clues.map((clue) => (
              <p key={clue} className="text-xs text-[#5d4e42]">• {clue}</p>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {lockDigits.map((digit, index) => (
              <div key={index} className="flex flex-col items-center gap-1 rounded-xl border border-[#cfc4b4] bg-white p-2">
                <button
                  type="button"
                  onClick={() => changeDigit(index, 1)}
                  className="h-8 w-full rounded-lg bg-[#3d5c52] text-sm font-black text-white"
                >
                  +
                </button>
                <span className="text-3xl font-black text-[#241c17]">{digit}</span>
                <button
                  type="button"
                  onClick={() => changeDigit(index, -1)}
                  className="h-8 w-full rounded-lg bg-[#e5dfd3] text-sm font-black text-[#352920]"
                >
                  −
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={openLock}
            className="w-full rounded-xl bg-[#b83b36] px-4 py-3 text-sm font-extrabold text-white"
          >
            Abrir candado
          </button>
        </div>
      )}

      {phase === 3 && (
        <div className="space-y-3 animate-[fade-in_350ms_ease-out_both]">
          <div className="flex items-center gap-2 text-sm font-bold text-[#352920]">
            <Search className="h-5 w-5 text-[#b83b36]" /> ¿Cuál es la media perdida?
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {stockings.map((stocking) => {
              const isSelected = selectedStocking === stocking.id
              return (
                <button
                  key={stocking.id}
                  type="button"
                  onClick={() => chooseStocking(stocking)}
                  style={{ borderColor: isSelected ? '#b83b36' : stocking.color }}
                  className={`flex min-h-24 flex-col items-center justify-center rounded-xl border-2 p-2 ${
                    isSelected ? 'bg-[#fff7f4]' : 'bg-[#f8f5ef]'
                  }`}
                >
                  <span className="text-3xl">🧦</span>
                  <span className="mt-1 text-[11px] font-bold text-[#241c17]">{stocking.name}</span>
                  <span className="text-[10px] text-[#5d4e42]">
                    {stocking.position} · {stocking.pattern} {stocking.hasStar ? '⭐' : ''}
                  </span>
                </button>
              )
            })}
          </div>
          <div className="grid gap-1.5 rounded-xl border border-[#e3dcd0] bg-[#f8f5ef] p-3">
            {stockingClues.map((clue) => (
              <p key={clue} className="text-xs text-[#5d4e42]">• {clue}</p>
            ))}
          </div>
        </div>
      )}

      {phase === 4 && (
        <div
          className="overflow-hidden rounded-2xl border-2 border-[#e49cb0] bg-[#fff7f4] py-7 text-center animate-[fade-in_500ms_ease-out_both]"
          role="status"
        >
          <div className="mx-auto flex h-20 w-20 animate-bounce items-center justify-center rounded-full bg-[#f2b5c4]/40 text-5xl">
            🧦
          </div>
          <Sparkles className="mx-auto mt-2 h-7 w-7 text-[#f4c542]" />
          <p className="mt-2 text-xl font-black text-[#241c17]">¡Media encontrada!</p>
          <p className="mt-1 text-sm font-bold text-[#3d5c52]">Completaste la búsqueda del Día 22 mi amoooor muy bien preciosa ♡.</p>
          <button
            type="button"
            onClick={() => setPhase(5)}
            disabled={!nextEnabled}
            className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl bg-[#3d5c52] px-4 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Siguiente
          </button>
        </div>
      )}

      {phase === 5 && (
        <div
          className="relative space-y-4 overflow-hidden rounded-2xl border-2 border-[#e49cb0] bg-gradient-to-b from-[#fff9fa] via-[#fff5f7] to-[#fdf0f3] p-5 sm:p-6 shadow-sm animate-[fade-in_500ms_ease-out_both]"
          role="status"
        >
          <div className="flex items-center justify-center gap-2 text-[#b83b36]">
            <Sparkles className="h-4 w-4 text-[#d4a238]" />
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em]">
              Mensaje del Día 22
            </p>
            <Sparkles className="h-4 w-4 text-[#d4a238]" />
          </div>

          <div className="mx-auto h-px w-16 bg-[#e49cb0]/70" />

          <p className="whitespace-pre-line font-serif text-[15px] sm:text-base italic leading-[1.85] tracking-[0.01em] text-[#3a2824]">
            {finalMessage}
          </p>

          <div className="pt-1 text-right font-serif text-xs italic text-[#8a5a64]">
            — Con todo mi cariño, Rafa ♡
          </div>
        </div>
      )}

      {feedback && phase < 4 && (
        <p
          className={`rounded-xl px-3 py-2 text-center text-xs font-bold ${
            feedbackKind === 'success'
              ? 'bg-[#e8eddf] text-[#3d5c52]'
              : feedbackKind === 'error'
                ? 'bg-[#f8e9e7] text-[#b83b36]'
                : 'bg-[#f4f1ea] text-[#5d4e42]'
          }`}
          aria-live="polite"
        >
          {feedbackKind === 'success' && <Check className="mr-1 inline h-3.5 w-3.5" />}
          {feedback}
        </p>
      )}
    </section>
  )
}
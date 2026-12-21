import { useEffect, useRef, useState } from 'react'
import { Sparkles, Ticket, Volume2, VolumeX } from 'lucide-react'
import { TREE_LIGHTS, TREE_LIGHTS_CONFIG } from '../config/minigames'

const { roundLengths, lightOnMs, lightPauseMs, retryDelayMs, toneDurationMs } = TREE_LIGHTS_CONFIG

function createSequences() {
  return roundLengths.map((length) => (
    Array.from({ length }, () => TREE_LIGHTS[Math.floor(Math.random() * TREE_LIGHTS.length)].id)
  ))
}

function playTone(audioContext, lightId) {
  if (!audioContext || audioContext.state !== 'running') return

  const light = TREE_LIGHTS.find((item) => item.id === lightId)
  if (!light) return

  const oscillator = audioContext.createOscillator()
  const gain = audioContext.createGain()
  const now = audioContext.currentTime
  oscillator.type = 'sine'
  oscillator.frequency.setValueAtTime(light.frequency, now)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.055, now + 0.025)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + toneDurationMs / 1000)
  oscillator.connect(gain)
  gain.connect(audioContext.destination)
  oscillator.start(now)
  oscillator.stop(now + toneDurationMs / 1000 + 0.02)
}

export default function TreeLightsMiniGame() {
  const [phase, setPhase] = useState('intro')
  const [sequences, setSequences] = useState([])
  const [roundIndex, setRoundIndex] = useState(0)
  const [inputIndex, setInputIndex] = useState(0)
  const [activeLight, setActiveLight] = useState(null)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [feedback, setFeedback] = useState('')
  const audioContextRef = useRef(null)
  const soundEnabledRef = useRef(soundEnabled)
  const sequenceTimerRef = useRef(null)
  const lightTimerRef = useRef(null)

  soundEnabledRef.current = soundEnabled

  useEffect(() => () => {
    window.clearTimeout(sequenceTimerRef.current)
    window.clearTimeout(lightTimerRef.current)
    audioContextRef.current?.close()
  }, [])

  useEffect(() => {
    if (phase !== 'showing' || !sequences[roundIndex]) return undefined

    let cancelled = false
    let step = 0
    const sequence = sequences[roundIndex]

    function showNextLight() {
      if (cancelled) return
      if (step >= sequence.length) {
        setActiveLight(null)
        setFeedback('¡Tu turno! Repite la secuencia en el mismo orden.')
        setPhase('input')
        return
      }

      const lightId = sequence[step]
      setActiveLight(lightId)
      if (soundEnabledRef.current) playTone(audioContextRef.current, lightId)

      lightTimerRef.current = window.setTimeout(() => {
        if (cancelled) return
        setActiveLight(null)
        step += 1
        sequenceTimerRef.current = window.setTimeout(showNextLight, lightPauseMs)
      }, lightOnMs)
    }

    sequenceTimerRef.current = window.setTimeout(showNextLight, 500)
    return () => {
      cancelled = true
      window.clearTimeout(sequenceTimerRef.current)
      window.clearTimeout(lightTimerRef.current)
    }
  }, [phase, roundIndex, sequences])

  useEffect(() => {
    if (phase !== 'error') return undefined

    const timer = window.setTimeout(() => {
      setInputIndex(0)
      setActiveLight(null)
      setPhase('showing')
      setFeedback('Mira otra vez, esta ronda sigue siendo tuya.')
    }, retryDelayMs)

    return () => window.clearTimeout(timer)
  }, [phase])

  useEffect(() => {
    const nextPhase = {
      success: 'praise',
      praise: 'compliment',
      compliment: 'message',
    }[phase]
    if (!nextPhase) return undefined

    const timer = window.setTimeout(() => setPhase(nextPhase), phase === 'success' ? 2000 : 2400)
    return () => window.clearTimeout(timer)
  }, [phase])

  function ensureAudioContext() {
    if (!audioContextRef.current) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext
      if (AudioContextClass) audioContextRef.current = new AudioContextClass()
    }
    if (audioContextRef.current?.state === 'suspended') audioContextRef.current.resume()
  }

  function startGame() {
    ensureAudioContext()
    window.clearTimeout(sequenceTimerRef.current)
    window.clearTimeout(lightTimerRef.current)
    setSequences(createSequences())
    setRoundIndex(0)
    setInputIndex(0)
    setActiveLight(null)
    setFeedback('Observa las luces con atención…')
    setPhase('showing')
  }

  function toggleSound() {
    const nextEnabled = !soundEnabled
    setSoundEnabled(nextEnabled)
    if (nextEnabled) ensureAudioContext()
  }

  function pressLight(lightId) {
    if (phase !== 'input') return

    const expectedLight = sequences[roundIndex]?.[inputIndex]
    if (soundEnabledRef.current) playTone(audioContextRef.current, lightId)
    setActiveLight(lightId)
    window.clearTimeout(lightTimerRef.current)
    lightTimerRef.current = window.setTimeout(() => setActiveLight(null), lightOnMs)

    if (lightId !== expectedLight) {
      setFeedback('¡Casi! No pasa nada, repetimos esta misma ronda.')
      setPhase('error')
      return
    }

    const nextInputIndex = inputIndex + 1
    if (nextInputIndex >= sequences[roundIndex].length) {
      window.clearTimeout(lightTimerRef.current)
      setActiveLight(null)
      setInputIndex(0)

      if (roundIndex + 1 >= roundLengths.length) {
        setPhase('success')
        setFeedback('¡Todo el árbol está brillando!')
      } else {
        setRoundIndex((currentRound) => currentRound + 1)
        setPhase('showing')
        setFeedback('¡Ronda completada! Vamos con la siguiente.')
      }
      return
    }

    setInputIndex(nextInputIndex)
  }

  const isCelebrating = ['success', 'praise', 'compliment', 'message'].includes(phase)
  const isFinalScreen = ['praise', 'compliment', 'message'].includes(phase)
  const completedRounds = isCelebrating ? roundLengths.length : roundIndex

  return (
    <section className="space-y-3.5 rounded-2xl border-2 border-[#cfc4b4] bg-white p-3.5 sm:p-4">
      <header className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#b83b36]">Minijuego</p>
          <h3 className="text-base font-black text-[#241c17]">Enciende las luces del árbol 🎄</h3>
        </div>
        {!isFinalScreen && <button
          type="button"
          onClick={toggleSound}
          aria-label={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
          title={soundEnabled ? 'Sonido activado' : 'Sonido desactivado'}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f4f1ea] text-[#3d5c52]"
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>}
      </header>

      {!isFinalScreen && <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-[#5d4e42]">
          {phase === 'intro' ? `${roundLengths.length} rondas · 8 luces de colores` : `Ronda ${Math.min(roundIndex + 1, roundLengths.length)} de ${roundLengths.length}`}
        </span>
        {phase !== 'intro' && (
          <div className="flex gap-1" aria-label={`${completedRounds} de ${roundLengths.length} rondas completadas`}>
            {roundLengths.map((_, index) => (
              <span key={index} className={`h-2 w-5 rounded-full ${index < completedRounds ? 'bg-[#3d5c52]' : index === roundIndex && !isCelebrating ? 'bg-[#b83b36]' : 'bg-[#e3dcd0]'}`} />
            ))}
          </div>
        )}
      </div>}

      {!isFinalScreen && <div className="relative mx-auto h-64 w-full max-w-[290px] overflow-hidden rounded-2xl border border-[#d8e2d5] bg-[#edf4eb] sm:h-72" aria-label="Árbol navideño con ocho luces de colores">
        <div className="absolute inset-x-0 bottom-0 h-12 bg-[#dce9d8]" />
        <div className="absolute bottom-8 left-1/2 h-14 w-10 -translate-x-1/2 rounded-b-md bg-[#8b6045]" />
        <div className="absolute bottom-10 left-1/2 h-[78%] w-[78%] -translate-x-1/2 bg-[#3d725b] [clip-path:polygon(50%_0,100%_100%,0_100%)]" />
        <div className="absolute bottom-10 left-1/2 h-[57%] w-[61%] -translate-x-1/2 bg-[#4b8665] [clip-path:polygon(50%_0,100%_100%,0_100%)]" />
        <div className="absolute bottom-10 left-1/2 h-[37%] w-[43%] -translate-x-1/2 bg-[#5b9670] [clip-path:polygon(50%_0,100%_100%,0_100%)]" />
        <span className={`absolute left-1/2 top-1 -translate-x-1/2 text-3xl text-[#f4c542] transition duration-300 ${isCelebrating ? 'scale-125 drop-shadow-[0_0_14px_rgba(244,197,66,0.95)]' : ''}`} aria-hidden="true">★</span>

        {TREE_LIGHTS.map((light) => {
          const isLit = activeLight === light.id || isCelebrating
          return (
            <button
              key={light.id}
              type="button"
              onClick={() => pressLight(light.id)}
              disabled={phase !== 'input'}
              aria-label={`Foco ${light.name}`}
              className={`absolute z-10 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 transition duration-150 active:scale-90 disabled:cursor-default ${isLit ? 'scale-110' : 'opacity-75 hover:opacity-100'}`}
              style={{
                left: light.position.left,
                top: light.position.top,
                backgroundColor: isLit ? light.color : `${light.color}77`,
                borderColor: isLit ? '#fff9dc' : `${light.color}bb`,
                boxShadow: isLit ? `0 0 10px 4px ${light.color}aa, 0 0 24px 8px ${light.color}66` : '0 2px 6px #18351d55',
              }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
            </button>
          )
        })}
      </div>}

      {phase === 'intro' ? (
        <div className="space-y-3 text-center">
          <p className="text-sm leading-relaxed text-[#5d4e42]">Observa la secuencia de las ocho luces y repítela en orden. Son {roundLengths.length} rondas; si una se complica, puedes volver a intentar esa misma.</p>
          <button type="button" onClick={startGame} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3d5c52] px-4 py-3 text-sm font-bold text-white hover:bg-[#314b43]">
            <Sparkles className="h-4 w-4" />
            Empezar
          </button>
        </div>
      ) : phase === 'success' || phase === 'praise' || phase === 'compliment' ? (
        <div key={phase} className="space-y-3 py-3 text-center animate-[fade-in_700ms_ease-out_both]" role="status">
          <Sparkles className="mx-auto h-7 w-7 animate-pulse text-[#b88736]" />
          {phase === 'success' && <p className="text-sm font-bold text-[#3d5c52]">¡Todo el árbol está brillando!</p>}
          {phase === 'praise' && <p className="text-xl font-black text-[#241c17]">Muy bien mi amor :3</p>}
          {phase === 'compliment' && <p className="text-lg font-bold text-[#3d5c52]">eres muy buena pasándote los jueguitos &gt;w&lt;♡</p>}
        </div>
      ) : phase === 'message' ? (
        <div key="message" className="animate-[fade-in_700ms_ease-out_both]" role="status">
          <div className="relative mx-auto max-w-sm overflow-hidden rounded-2xl border-2 border-dashed border-[#b88736] bg-[#fff9e9] px-5 py-5 text-center shadow-[0_6px_18px_rgba(112,74,59,0.12)] before:absolute before:-left-3 before:top-1/2 before:h-6 before:w-6 before:-translate-y-1/2 before:rounded-full before:bg-white after:absolute after:-right-3 after:top-1/2 after:h-6 after:w-6 after:-translate-y-1/2 after:rounded-full after:bg-white">
            <div className="mb-3 flex items-center justify-center gap-2 text-[#a66f23]">
              <Sparkles className="h-4 w-4 animate-pulse" />
              <span className="text-[11px] font-black uppercase tracking-widest">Vale especial</span>
              <Sparkles className="h-4 w-4 animate-pulse" />
            </div>
            <Ticket className="mx-auto mb-2 h-9 w-9 -rotate-6 text-[#b83b36] drop-shadow-sm" />
            <p className="font-serif text-lg font-bold leading-relaxed text-[#352920]">
              Vale por un dibujo hecho por mí especialmente para ti.
            </p>
            <div className="mt-4 border-t border-dashed border-[#d8c3a6] pt-2 text-[10px] font-bold uppercase tracking-wider text-[#8a7259]">
              Hecho con mucho cariño · Para ti ♡
            </div>
          </div>
        </div>
      ) : (
        <p className="min-h-5 text-center text-xs font-semibold text-[#5d4e42]" aria-live="polite">
          {phase === 'showing' ? 'Observa las luces…' : feedback}
          {phase === 'input' && ` · ${inputIndex}/${sequences[roundIndex]?.length || 0}`}
        </p>
      )}
    </section>
  )
}

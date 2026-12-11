import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Play, RotateCcw, Trophy, Zap } from 'lucide-react'
import { getSleighRaceReward } from '../config/calendarConfig'

const RACE_DURATION = 30
const POST_FINISH_COOLDOWN_MS = 2000

const TRACK_ENTITIES = [
  { emoji: '🎁', points: 15, label: '+15', type: 'good' },
  { emoji: '🎁', points: 15, label: '+15', type: 'good' },
  { emoji: '🐱', points: 30, label: '+30', type: 'bonus' },
  { emoji: '💖', points: 30, label: '+30', type: 'bonus' },
  { emoji: '⚡', points: 20, label: 'TURBO', type: 'turbo' },
  { emoji: '🪨', points: -25, label: '-25', type: 'hazard' },
  { emoji: '⛄', points: -25, label: '-25', type: 'hazard' },
]

export default function SleighRaceMiniGame() {
  const [status, setStatus] = useState('idle') // 'idle' | 'playing' | 'finished'
  const [timeLeft, setTimeLeft] = useState(RACE_DURATION)
  const [score, setScore] = useState(0)
  const [distance, setDistance] = useState(0)
  const [lane, setLane] = useState(1) // 0: izq, 1: centro, 2: der
  const [items, setItems] = useState([])
  const [turboActive, setTurboActive] = useState(false)
  const [banner, setBanner] = useState('')
  const [resultLocked, setResultLocked] = useState(false)

  const laneRef = useRef(1)
  const itemsRef = useRef([])
  const turboUntilRef = useRef(0)
  const spawnCooldownRef = useRef(0)
  const nextIdRef = useRef(1)
  const startTimeRef = useRef(0)
  const finishedAtRef = useRef(0)

  function moveLane(delta) {
    if (status !== 'playing') return
    const next = Math.max(0, Math.min(2, laneRef.current + delta))
    laneRef.current = next
    setLane(next)
  }

  function startRace() {
    if (status === 'finished' && performance.now() - finishedAtRef.current < POST_FINISH_COOLDOWN_MS) {
      return
    }

    laneRef.current = 1
    itemsRef.current = []
    turboUntilRef.current = 0
    spawnCooldownRef.current = 0.25
    finishedAtRef.current = 0
    startTimeRef.current = performance.now()

    setLane(1)
    setItems([])
    setScore(0)
    setDistance(0)
    setTimeLeft(RACE_DURATION)
    setTurboActive(false)
    setBanner('')
    setResultLocked(false)
    setStatus('playing')
  }

  // Temporizador del bloqueo de 2s tras terminar la carrera
  useEffect(() => {
    if (status !== 'finished') return

    setResultLocked(true)
    const unlockTimer = setTimeout(() => {
      setResultLocked(false)
    }, POST_FINISH_COOLDOWN_MS)

    return () => clearTimeout(unlockTimer)
  }, [status])

  // Controles de teclado por si lo pruebas en PC
  useEffect(() => {
    if (status !== 'playing') return
    function onKeyDown(e) {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        moveLane(-1)
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        moveLane(1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [status])

  // Bucle principal de carrera (60fps)
  useEffect(() => {
    if (status !== 'playing') return

    let frameId
    let lastTime = performance.now()

    function loop(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now

      const elapsed = (now - startTimeRef.current) / 1000
      const remaining = Math.max(0, Math.ceil(RACE_DURATION - elapsed))
      setTimeLeft(remaining)

      if (elapsed >= RACE_DURATION) {
        finishedAtRef.current = now
        itemsRef.current = []
        setItems([])
        setTurboActive(false)
        setResultLocked(true)
        setStatus('finished')
        return
      }

      const hasTurbo = now < turboUntilRef.current
      setTurboActive(hasTurbo)

      // Velocidad sube gradualmente con el tiempo + turbo
      const baseSpeed = 48 + elapsed * 1.15
      const speed = hasTurbo ? baseSpeed * 1.45 : baseSpeed

      setDistance((prev) => prev + speed * dt * 0.45)

      // Generar nuevos obstáculos / regalos
      spawnCooldownRef.current -= dt
      if (spawnCooldownRef.current <= 0) {
        const spawnLane = Math.floor(Math.random() * 3)
        const template =
          TRACK_ENTITIES[Math.floor(Math.random() * TRACK_ENTITIES.length)]

        itemsRef.current.push({
          id: nextIdRef.current++,
          lane: spawnLane,
          y: -10,
          ...template,
        })

        // Ocasionalmente suelta un segundo ítem en otro carril (no obstáculo doble bloqueante)
        if (Math.random() < 0.32 && template.type !== 'hazard') {
          const otherLanes = [0, 1, 2].filter((l) => l !== spawnLane)
          const secondLane = otherLanes[Math.floor(Math.random() * otherLanes.length)]
          const secondTemplate = TRACK_ENTITIES[0] // regalo
          itemsRef.current.push({
            id: nextIdRef.current++,
            lane: secondLane,
            y: -14,
            ...secondTemplate,
          })
        }

        const interval = Math.max(0.42, 0.78 - elapsed * 0.01)
        spawnCooldownRef.current = hasTurbo ? interval * 0.8 : interval
      }

      // Mover ítems y detectar colisiones con el trineo (ubicado entre y=74 y y=91)
      const surviving = []
      for (const item of itemsRef.current) {
        const nextY = item.y + speed * dt
        const hitPlayer =
          item.lane === laneRef.current && nextY >= 74 && nextY <= 91

        if (hitPlayer) {
          setScore((prev) => Math.max(0, prev + item.points))
          if (item.type === 'turbo') {
            turboUntilRef.current = now + 2600
            setBanner('⚡ ¡TURBO ACTIVADO! +20 pts')
          } else if (item.type === 'hazard') {
            turboUntilRef.current = 0
            setBanner(`${item.emoji} ¡Choque! ${item.label} pts`)
          } else {
            setBanner(`${item.emoji} ${item.label} pts`)
          }
          continue
        }

        if (nextY < 108) {
          surviving.push({ ...item, y: nextY })
        }
      }

      itemsRef.current = surviving
      setItems([...surviving])

      frameId = requestAnimationFrame(loop)
    }

    frameId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frameId)
  }, [status])

  const reward = getSleighRaceReward(score)
  const lanePercent = `${lane * 33.3333}%`

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className="p-4 rounded-2xl bg-white border-2 border-[#cfc4b4] space-y-3.5 select-none [-webkit-touch-callout:none]"
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#b83b36]">
            Minijuego · Carreras
          </p>
          <h3 className="text-base font-black text-[#241c17]">
            Trineo Express 🛷
          </h3>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-black">
          <span className="px-2.5 py-1 rounded-full bg-[#f4f1ea] border border-[#cfc4b4] text-[#241c17]">
            ⏱ {timeLeft}s
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#3d5c52] text-white">
            🏁 {Math.floor(distance)}m
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#3c8d5c] text-white">
            ⭐ {score} pts
          </span>
        </div>
      </div>

      {status === 'idle' && (
        <div className="space-y-3">
          <p className="text-xs text-[#5d4e42] leading-relaxed">
            Cambia de carril durante <strong>30 segundos</strong> para recoger regalos (<strong>+15</strong>), gatitos/corazones (<strong>+30</strong>) y rayos turbo (<strong>⚡ +20</strong>). ¡Esquiva rocas y muñecos (<strong>-25</strong>)!
          </p>
          <div className="rounded-xl bg-[#f4f1ea] border border-[#e3dcd0] p-3 text-xs space-y-1 text-[#352920]">
            <p className="font-bold text-[#241c17]">Premios de carrera:</p>
            <p>• 0 pts: Un cabezazo 🐐</p>
            <p>• 1–599 pts: Dulce o bebida favorita 🍫</p>
            <p>• 600-899 pts: Elegir peli/serie y snacks de la tarde 🍿</p>
            <p>• 900+ pts: Sorpresa :3🏆</p>
          </div>
          <button
            type="button"
            onClick={startRace}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#b83b36] hover:bg-[#a3312c] text-white text-sm font-bold cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Arrancar carrera
          </button>
        </div>
      )}

      {status === 'playing' && (
        <div className="space-y-2.5 select-none [-webkit-touch-callout:none]">
          {/* Pista de 3 carriles */}
          <div
            className={`relative h-72 sm:h-80 rounded-2xl border-2 overflow-hidden transition-colors ${
              turboActive
                ? 'bg-[#2a443c] border-[#f2b5c4]'
                : 'bg-[#355249] border-[#294039]'
            }`}
          >
            {/* Líneas divisorias de carriles */}
            <div className="absolute inset-y-0 left-1/3 w-0.5 border-l-2 border-dashed border-white/25 pointer-events-none" />
            <div className="absolute inset-y-0 left-2/3 w-0.5 border-l-2 border-dashed border-white/25 pointer-events-none" />

            {/* Indicador de turbo arriba */}
            {turboActive && (
              <div className="absolute top-2 inset-x-0 flex justify-center z-20 pointer-events-none">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#f2b5c4] text-[#352920] text-[10px] font-black uppercase tracking-wider shadow-xs">
                  <Zap className="w-3 h-3 fill-current" />
                  Turbo activo
                </span>
              </div>
            )}

            {/* Zonas táctiles izquierda / derecha sobre la misma pista */}
            <button
              type="button"
              aria-label="Mover a la izquierda"
              onPointerDown={(e) => {
                e.preventDefault()
                moveLane(-1)
              }}
              style={{ touchAction: 'manipulation' }}
              className="absolute inset-y-0 left-0 w-1/2 z-10 cursor-pointer focus:outline-none select-none [-webkit-touch-callout:none]"
            />
            <button
              type="button"
              aria-label="Mover a la derecha"
              onPointerDown={(e) => {
                e.preventDefault()
                moveLane(1)
              }}
              style={{ touchAction: 'manipulation' }}
              className="absolute inset-y-0 right-0 w-1/2 z-10 cursor-pointer focus:outline-none select-none [-webkit-touch-callout:none]"
            />

            {/* Ítems y obstáculos descendiendo */}
            {items.map((item) => (
              <div
                key={item.id}
                style={{
                  left: `${item.lane * 33.3333}%`,
                  top: `${item.y}%`,
                }}
                className="absolute w-1/3 -translate-y-1/2 flex flex-col items-center justify-center pointer-events-none"
              >
                <span className="text-2xl sm:text-3xl leading-none drop-shadow-xs">
                  {item.emoji}
                </span>
                <span
                  className={`mt-0.5 text-[9px] font-black px-1.5 py-0.2 rounded-full ${
                    item.type === 'hazard'
                      ? 'bg-[#b83b36] text-white'
                      : item.type === 'turbo'
                        ? 'bg-[#f2b5c4] text-[#241c17]'
                        : 'bg-[#3c8d5c] text-white'
                  }`}
                >
                  {item.label}
                </span>
              </div>
            ))}

            {/* Trineo del jugador */}
            <div
              style={{ left: lanePercent }}
              className="absolute bottom-3 w-1/3 transition-[left] duration-100 ease-out flex flex-col items-center justify-center pointer-events-none z-20"
            >
              <div
                className={`px-3 py-1.5 rounded-2xl border shadow-md flex flex-col items-center ${
                  turboActive
                    ? 'bg-[#f2b5c4] border-white scale-105'
                    : 'bg-[#f4f1ea] border-[#cfc4b4]'
                }`}
              >
                <span className="text-2xl sm:text-3xl leading-none">🛷</span>
                {turboActive && (
                  <span className="text-[9px] font-black text-[#b83b36] leading-none mt-0.5">
                    🔥
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Botones grandes abajo para pulgares en celular */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault()
                moveLane(-1)
              }}
              disabled={lane === 0}
              style={{ touchAction: 'manipulation' }}
              className="py-3 rounded-2xl bg-[#ebe6dc] active:bg-[#dcd4c5] disabled:opacity-40 border border-[#cfc4b4] text-[#241c17] font-black text-sm inline-flex items-center justify-center gap-1 cursor-pointer select-none [-webkit-touch-callout:none]"
            >
              <ChevronLeft className="w-5 h-5" />
              Izquierda
            </button>
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault()
                moveLane(1)
              }}
              disabled={lane === 2}
              style={{ touchAction: 'manipulation' }}
              className="py-3 rounded-2xl bg-[#ebe6dc] active:bg-[#dcd4c5] disabled:opacity-40 border border-[#cfc4b4] text-[#241c17] font-black text-sm inline-flex items-center justify-center gap-1 cursor-pointer select-none [-webkit-touch-callout:none]"
            >
              Derecha
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <p className="text-center text-xs font-bold text-[#6d5d50] min-h-4">
            {banner || 'Toca izquierda/derecha en la pista o usa los botones'}
          </p>
        </div>
      )}

      {status === 'finished' && (
        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-[#f2b5c4]/35 border border-[#e49cb0] space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#b83b36]">
              <Trophy className="w-4 h-4" />
              {reward.tier} · {score} pts ({Math.floor(distance)}m)
            </div>
            <p className="text-sm font-black text-[#241c17] whitespace-pre-line">
              {reward.prize}
            </p>
            <p className="text-xs text-[#5d4e42]">
              Mándame captura de tu carrera para anotar tu premio ✨
            </p>
          </div>

          <button
            type="button"
            onClick={startRace}
            disabled={resultLocked}
            style={{ touchAction: 'manipulation' }}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[#3d5c52] hover:bg-[#314b43] disabled:opacity-55 disabled:cursor-not-allowed text-[#f4f1ea] text-sm font-bold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {resultLocked ? 'Espera 2s para ver tu puntaje...' : 'Correr de nuevo'}
          </button>
        </div>
      )}
    </div>
  )
}
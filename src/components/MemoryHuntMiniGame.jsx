import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Play, RotateCcw, Sparkles } from 'lucide-react'
import { MEMORY_HUNT_MEMORIES, MEMORY_HUNT_FINAL_MESSAGE } from '../config/minigames'

const BOARD_WIDTH = 320
const BOARD_HEIGHT = 180
const MOVE_STEP = 6

function pixel(ctx, x, y, width, height, color) {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x), Math.round(y), width, height)
}

function getFacing(dx, dy) {
  if (Math.abs(dx) >= Math.abs(dy)) return dx < 0 ? 'left' : 'right'
  return dy < 0 ? 'up' : 'down'
}

function drawSusanCharacter(ctx, x, y, facing, frame) {
  const px = Math.round(x)
  const py = Math.round(y)
  const bob = frame ? 1 : 0
  const skin = '#f0c49d'
  const hair = '#450a0a'
  const shirt = '#171719'
  const pants = '#a9d8ed'

  pixel(ctx, px - 8, py + 1, 16, 3, '#26342d55')
  pixel(ctx, px - 5, py - 18 - bob, 10, 8, skin)
  pixel(ctx, px - 6, py - 19 - bob, 12, 4, hair)
  pixel(ctx, px - 7, py - 16 - bob, 3, 5, hair)
  pixel(ctx, px + 4, py - 16 - bob, 3, 4, hair)

  if (facing === 'up') {
    pixel(ctx, px - 6, py - 17 - bob, 12, 7, hair)
  } else if (facing === 'down') {
    pixel(ctx, px - 3, py - 14 - bob, 2, 2, '#332821')
    pixel(ctx, px + 2, py - 14 - bob, 2, 2, '#332821')
  } else {
    pixel(ctx, facing === 'left' ? px - 4 : px + 3, py - 14 - bob, 2, 2, '#332821')
  }

  pixel(ctx, px - 5, py - 9 - bob, 10, 9, shirt)
  pixel(ctx, px - 8, py - 8 - bob, 3, 5, skin)
  pixel(ctx, px + 5, py - 8 - bob, 3, 5, skin)
  pixel(ctx, px - 8, py - 3 - bob, 3, 2, skin)
  pixel(ctx, px + 5, py - 3 - bob, 3, 2, skin)
  pixel(ctx, px - 5, py - 1 - bob, 4, 6 + bob, pants)
  pixel(ctx, px + 1, py - 1 + bob, 4, 6 - bob, pants)
  pixel(ctx, px - 3, py + bob, 2, 3, '#d3effa')
  pixel(ctx, px - 5, py + 4, 4, 2, '#efe2cd')
  pixel(ctx, px + 1, py + 4, 4, 2, '#efe2cd')
  pixel(ctx, px + (facing === 'left' ? -6 : 3), py - 7, 3, 3, '#f2b5c4')

  ctx.font = 'bold 7px monospace'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fff9f2'
  ctx.fillText('SUSAN', px, py - 22 - bob)
}

function drawMemory(ctx, memory) {
  const x = Math.round((memory.x / 100) * BOARD_WIDTH)
  const y = Math.round((memory.y / 100) * BOARD_HEIGHT)

  // Destello fijo: los recuerdos no se mueven al caminar Susan.
  pixel(ctx, x - 5, y - 9, 2, 2, '#fff2bd')
  pixel(ctx, x + 6, y - 4, 2, 2, '#f7dda1')
  pixel(ctx, x - 8, y + 3, 1, 3, '#fff2bd')
  pixel(ctx, x + 8, y + 7, 2, 1, '#f7dda1')

  ctx.font = '13px monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#fff9f2'
  ctx.fillText(memory.icon, x, y)
  ctx.textBaseline = 'alphabetic'
}

function drawParkBackground(ctx) {
  ctx.imageSmoothingEnabled = false

  // Cielo cálido de atardecer.
  pixel(ctx, 0, 0, 320, 42, '#d8e3e2')
  pixel(ctx, 0, 42, 320, 22, '#cbd9d2')
  pixel(ctx, 238, 8, 22, 22, '#efd58a')
  pixel(ctx, 242, 12, 14, 14, '#f5dfa1')

  // Nubes suaves, construidas por bloques pixelados.
  pixel(ctx, 18, 13, 25, 4, '#f5f1df')
  pixel(ctx, 24, 9, 11, 8, '#f5f1df')
  pixel(ctx, 9, 17, 43, 5, '#eae9d8')
  pixel(ctx, 75, 25, 30, 4, '#f5f1df')
  pixel(ctx, 82, 21, 16, 8, '#f5f1df')
  pixel(ctx, 66, 29, 51, 4, '#eae9d8')
  pixel(ctx, 158, 12, 27, 4, '#f5f1df')
  pixel(ctx, 165, 8, 13, 8, '#f5f1df')

  // Montañas y arboleda lejana.
  pixel(ctx, 0, 50, 320, 18, '#9da99a')
  for (let x = -10; x < 320; x += 28) {
    pixel(ctx, x, 56, 32, 12, '#8f9e8c')
    pixel(ctx, x + 8, 48, 16, 13, '#a6b39d')
  }
  pixel(ctx, 0, 61, 320, 8, '#7f9277')

  // Césped con varias capas de textura.
  pixel(ctx, 0, 68, 320, 112, '#718f67')
  pixel(ctx, 0, 68, 320, 7, '#91a96f')
  for (let x = 4; x < 320; x += 13) {
    const y = 78 + ((x * 7) % 28)
    pixel(ctx, x, y, 5, 2, '#86a174')
    pixel(ctx, x + 3, y - 2, 2, 3, '#9db67f')
  }

  // Camino curvo de tierra, con piedritas.
  pixel(ctx, 0, 132, 320, 26, '#b6a27f')
  pixel(ctx, 0, 136, 320, 18, '#cbb892')
  pixel(ctx, 0, 132, 320, 3, '#d7c39e')
  for (const [x, y, color] of [
    [17, 140, '#918469'], [43, 151, '#d9cba9'], [69, 137, '#9e9274'],
    [91, 155, '#e1d1ad'], [132, 143, '#9c9175'], [166, 151, '#ddd0aa'],
    [203, 138, '#928769'], [238, 155, '#dfcca6'], [281, 142, '#978968'],
    [306, 152, '#ddd0aa'],
  ]) pixel(ctx, x, y, 3, 2, color)

  // Cerca de madera al fondo.
  pixel(ctx, 0, 96, 320, 3, '#806448')
  pixel(ctx, 0, 106, 320, 3, '#806448')
  for (let x = 6; x < 320; x += 23) {
    pixel(ctx, x, 88, 5, 25, '#9a7451')
    pixel(ctx, x + 1, 90, 3, 20, '#b28a62')
    pixel(ctx, x - 1, 87, 7, 4, '#806448')
  }

  // Sombra y césped bajo los árboles.
  pixel(ctx, 8, 112, 64, 7, '#607c58')
  pixel(ctx, 248, 112, 58, 7, '#607c58')
}

function drawTree(ctx, x, y, scale = 1) {
  const s = scale
  pixel(ctx, x - 4 * s, y - 2 * s, 8 * s, 31 * s, '#70543d')
  pixel(ctx, x - 7 * s, y + 20 * s, 14 * s, 5 * s, '#604636')
  pixel(ctx, x - 22 * s, y - 31 * s, 44 * s, 27 * s, '#55785a')
  pixel(ctx, x - 29 * s, y - 22 * s, 58 * s, 18 * s, '#668968')
  pixel(ctx, x - 16 * s, y - 37 * s, 32 * s, 28 * s, '#789b70')
  pixel(ctx, x - 25 * s, y - 28 * s, 12 * s, 8 * s, '#91aa7d')
  pixel(ctx, x + 8 * s, y - 34 * s, 15 * s, 9 * s, '#91aa7d')
  pixel(ctx, x - 10 * s, y - 22 * s, 7 * s, 5 * s, '#4d704f')
  pixel(ctx, x + 10 * s, y - 17 * s, 8 * s, 5 * s, '#4d704f')
}

function drawBench(ctx) {
  // Sombra y patas.
  pixel(ctx, 82, 91, 55, 4, '#26342d55')
  pixel(ctx, 90, 75, 4, 20, '#604636')
  pixel(ctx, 126, 75, 4, 20, '#604636')
  // Tabla posterior y asiento de madera.
  pixel(ctx, 84, 68, 48, 5, '#9a7451')
  pixel(ctx, 84, 74, 48, 5, '#b28a62')
  pixel(ctx, 84, 82, 48, 5, '#9a7451')
  pixel(ctx, 86, 83, 44, 4, '#c09a70')
  pixel(ctx, 84, 68, 48, 2, '#bd9871')
  pixel(ctx, 101, 69, 2, 18, '#806448')
  pixel(ctx, 119, 69, 2, 18, '#806448')
}

function drawLamp(ctx, x, y) {
  pixel(ctx, x - 2, y - 1, 4, 34, '#4e5350')
  pixel(ctx, x - 6, y + 30, 12, 4, '#3e4542')
  pixel(ctx, x - 8, y - 6, 16, 4, '#4e5350')
  pixel(ctx, x - 5, y - 15, 10, 10, '#f4d98f')
  pixel(ctx, x - 7, y - 17, 14, 4, '#61564a')
  pixel(ctx, x - 3, y - 13, 6, 6, '#fff1b5')
}

function drawPond(ctx) {
  pixel(ctx, 210, 126, 72, 28, '#7e9d86')
  pixel(ctx, 216, 122, 60, 28, '#91b3a1')
  pixel(ctx, 223, 126, 46, 18, '#79aeb1')
  pixel(ctx, 229, 132, 31, 3, '#afd1c5')
  pixel(ctx, 238, 139, 18, 2, '#b7d7cb')
  pixel(ctx, 219, 151, 54, 4, '#d3bd8d')
  pixel(ctx, 251, 126, 8, 4, '#6b8d69')
  pixel(ctx, 253, 122, 4, 6, '#86a86f')
}

function drawParkDecorations(ctx) {
  drawTree(ctx, 22, 112, 0.82)
  drawTree(ctx, 292, 109, 0.75)
  drawBench(ctx)
  drawLamp(ctx, 158, 102)
  drawLamp(ctx, 270, 104)
  drawPond(ctx)

  // Arbustos floridos.
  for (const [x, y] of [[48, 126], [62, 132], [186, 133], [198, 122], [288, 150]]) {
    pixel(ctx, x - 10, y - 4, 20, 10, '#55774f')
    pixel(ctx, x - 7, y - 9, 14, 8, '#6f8f61')
    pixel(ctx, x - 3, y - 11, 7, 5, '#89a875')
    pixel(ctx, x - 6, y - 3, 3, 3, '#f2b5c4')
    pixel(ctx, x + 5, y - 6, 3, 3, '#f2d2a1')
  }

  // Flores pequeñas y tréboles repartidos por el césped.
  for (const [x, y, color] of [
    [12, 155, '#f2b5c4'], [35, 118, '#f5dfa1'], [75, 145, '#f2b5c4'],
    [112, 166, '#e8c5d2'], [180, 158, '#f5dfa1'], [194, 112, '#f2b5c4'],
    [266, 166, '#e8c5d2'], [303, 128, '#f5dfa1'],
  ]) {
    pixel(ctx, x, y, 2, 5, '#55774f')
    pixel(ctx, x - 2, y - 2, 2, 2, color)
    pixel(ctx, x + 2, y - 1, 2, 2, color)
  }
}

function drawScene(ctx, player, collectedIds, facing, frame) {
  drawParkBackground(ctx)
  drawParkDecorations(ctx)

  MEMORY_HUNT_MEMORIES.forEach((memory) => {
    if (!collectedIds.includes(memory.id)) drawMemory(ctx, memory)
  })

  drawSusanCharacter(
    ctx,
    (player.x / 100) * BOARD_WIDTH,
    (player.y / 100) * BOARD_HEIGHT,
    facing,
    frame
  )
}

export default function MemoryHuntMiniGame() {
  const canvasRef = useRef(null)
  const playerRef = useRef({ x: 50, y: 93 })
  const targetRef = useRef(null)
  const collectedRef = useRef([])

  const [status, setStatus] = useState('idle')
  const [player, setPlayer] = useState({ x: 50, y: 93 })
  const [targetPos, setTargetPos] = useState(null)
  const [collectedIds, setCollectedIds] = useState([])
  const [memoryPhrase, setMemoryPhrase] = useState('')
  const [memoryPaused, setMemoryPaused] = useState(false)
  const [continueReady, setContinueReady] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [facing, setFacing] = useState('down')
  const [walkingFrame, setWalkingFrame] = useState(0)

  function resetGame() {
    playerRef.current = { x: 50, y: 93 }
    targetRef.current = null
    collectedRef.current = []
    setPlayer({ x: 50, y: 93 })
    setTargetPos(null)
    setCollectedIds([])
    setMemoryPhrase('')
    setMemoryPaused(false)
    setContinueReady(false)
    setCompleted(false)
    setFacing('down')
    setWalkingFrame(0)
    setStatus('playing')
  }

  function startGame() {
    resetGame()
  }

  function moveTo(target) {
    if (status !== 'playing' || completed || memoryPaused) return

    const current = playerRef.current
    const dx = target.x - current.x
    const dy = target.y - current.y
    if (Math.hypot(dx, dy) < 0.1) return

    setFacing(getFacing(dx, dy))
    const next = {
      x: Math.max(3, Math.min(97, target.x)),
      y: Math.max(14, Math.min(86, target.y)),
    }
    targetRef.current = next
    setTargetPos(next)
  }

  function moveBy(dx, dy) {
    if (status !== 'playing' || completed || memoryPaused) return
    const current = playerRef.current
    moveTo({
      x: Math.max(3, Math.min(97, current.x + dx)),
      y: Math.max(14, Math.min(86, current.y + dy)),
    })
  }

  function handleBoardPointerDown(event) {
    if (status !== 'playing' || completed || memoryPaused) return
    event.preventDefault()
    const rect = event.currentTarget.getBoundingClientRect()
    moveTo({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    })
  }

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!ctx) return
    drawScene(ctx, player, collectedIds, facing, walkingFrame)
  }, [player, collectedIds, facing, walkingFrame])

  useEffect(() => {
    if (status !== 'playing' || completed || memoryPaused || !targetPos) return undefined

    let frameId
    let lastTime = 0

    function walk(time) {
      const target = targetRef.current
      if (!target) return

      const current = playerRef.current
      const dx = target.x - current.x
      const dy = target.y - current.y
      const distance = Math.hypot(dx, dy)

      if (distance <= 0.6) {
        targetRef.current = null
        setTargetPos(null)
        setWalkingFrame(0)
        return
      }

      const elapsed = lastTime ? Math.min(time - lastTime, 32) : 16
      lastTime = time
      const nextDistance = Math.min(distance, elapsed * 0.035)
      const next = {
        x: current.x + (dx / distance) * nextDistance,
        y: current.y + (dy / distance) * nextDistance,
      }

      playerRef.current = next
      setPlayer(next)
      setWalkingFrame(Math.floor((next.x + next.y) / 5) % 2)

      MEMORY_HUNT_MEMORIES.forEach((memory) => {
        if (collectedRef.current.includes(memory.id)) return
        const memoryDistance = Math.hypot(next.x - memory.x, next.y - memory.y)
        if (memoryDistance <= 2.5) {
          const nextCollected = [...collectedRef.current, memory.id]
          collectedRef.current = nextCollected
          setCollectedIds(nextCollected)
          setMemoryPhrase(memory.phrase)
          setMemoryPaused(true)
          setWalkingFrame(0)
          targetRef.current = null
          setTargetPos(null)

          if (nextCollected.length === MEMORY_HUNT_MEMORIES.length) {
            setWalkingFrame(0)
          }
        }
      })

      frameId = window.requestAnimationFrame(walk)
    }

    frameId = window.requestAnimationFrame(walk)
    return () => window.cancelAnimationFrame(frameId)
  }, [targetPos, status, completed, memoryPaused])

  useEffect(() => {
    if (status !== 'playing' || completed) return undefined

    function handleKeyDown(event) {
      const directions = {
        ArrowUp: [0, -MOVE_STEP],
        ArrowDown: [0, MOVE_STEP],
        ArrowLeft: [-MOVE_STEP, 0],
        ArrowRight: [MOVE_STEP, 0],
        w: [0, -MOVE_STEP],
        W: [0, -MOVE_STEP],
        s: [0, MOVE_STEP],
        S: [0, MOVE_STEP],
        a: [-MOVE_STEP, 0],
        A: [-MOVE_STEP, 0],
        d: [MOVE_STEP, 0],
        D: [MOVE_STEP, 0],
      }
      const direction = directions[event.key]
      if (!direction) return
      event.preventDefault()
      moveBy(...direction)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [status, completed, memoryPaused])

  function handleDPadPointerDown(event, dx, dy) {
    event.preventDefault()
    moveBy(dx, dy)
  }

  function handleContinueFromMemory() {
    if (!continueReady) return

    setMemoryPaused(false)
    setMemoryPhrase('')

    if (collectedRef.current.length === MEMORY_HUNT_MEMORIES.length) {
      setCompleted(true)
    }
  }

  useEffect(() => {
    if (!memoryPaused) {
      setContinueReady(false)
      return undefined
    }

    setContinueReady(false)
    const timer = window.setTimeout(() => {
      setContinueReady(true)
    }, 2000)

    return () => window.clearTimeout(timer)
  }, [memoryPaused])

  return (
    <div
      onContextMenu={(event) => event.preventDefault()}
      className="space-y-3 rounded-2xl border-2 border-[#cfc4b4] bg-white p-3 sm:p-4 select-none [-webkit-touch-callout:none]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#b83b36]">Minijuego · Día 14</p>
          <h3 className="text-sm font-black text-[#241c17] sm:text-base">Caza de recuerdos 💝</h3>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="shrink-0 rounded-full border border-[#cfc4b4] bg-[#f4f1ea] px-2.5 py-1 text-xs font-black text-[#241c17]">
            {collectedIds.length}/5
          </span>
          {status === 'playing' && (
            <button
              type="button"
              onPointerDown={(event) => {
                event.preventDefault()
                resetGame()
              }}
              aria-label="Reiniciar juego"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#cfc4b4] bg-[#ebe6dc] text-[#352920]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border-2 border-[#cfc4b4] bg-[#b8d7ea]">
        <canvas
          ref={canvasRef}
          width={BOARD_WIDTH}
          height={BOARD_HEIGHT}
          role="button"
          tabIndex={0}
          aria-label="Caza de recuerdos. Toca el mapa para buscar los cinco recuerdos."
          onPointerDown={handleBoardPointerDown}
          className="block h-auto w-full cursor-crosshair [image-rendering:pixelated]"
          style={{ aspectRatio: '16 / 9', touchAction: 'none' }}
        />
      </div>

      {status === 'idle' && (
        <div className="space-y-3">
          <p className="text-xs leading-relaxed text-[#5d4e42]">
            Explora el escenario, toca el mapa o usa las flechas y encuentra los <strong>5 recuerdos</strong> escondidos.
          </p>
          <button
            type="button"
            onClick={startGame}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#b83b36] px-4 py-3 text-sm font-bold text-white hover:bg-[#a3312c]"
          >
            <Play className="h-4 w-4 fill-current" />
            Empezar a buscar
          </button>
        </div>
      )}

      {status === 'playing' && memoryPaused && (
        <div className="space-y-2.5">
          <div className="rounded-xl border border-[#e49cb0] bg-[#f2b5c4]/30 px-3 py-3">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#b83b36]">
              Recuerdo encontrado · {collectedIds.length}/5
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#352920]">{memoryPhrase}</p>
          </div>
          <button
            type="button"
            onClick={handleContinueFromMemory}
            disabled={!continueReady}
            className="inline-flex w-full cursor-pointer items-center justify-center rounded-xl bg-[#b83b36] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#a3312c] disabled:cursor-wait disabled:opacity-60"
          >
            {continueReady ? 'Continuar' : 'Cargando recuerdo...'}
          </button>
        </div>
      )}

      {status === 'playing' && !completed && !memoryPaused && (
        <>
          <p className="text-center text-xs font-medium text-[#5d4e42]">Toca un lugar del mapa o usa las flechas para explorar.</p>

          <div className="grid grid-cols-3 grid-rows-2 place-items-center gap-1.5" aria-label="Controles de movimiento">
            <span />
            <button type="button" aria-label="Mover arriba" onPointerDown={(event) => handleDPadPointerDown(event, 0, -MOVE_STEP)} className="flex h-11 w-14 cursor-pointer items-center justify-center rounded-xl border border-[#cfc4b4] bg-[#ebe6dc] text-[#241c17] active:bg-[#dcd4c5]"><ArrowUp className="h-5 w-5" /></button>
            <span />
            <button type="button" aria-label="Mover a la izquierda" onPointerDown={(event) => handleDPadPointerDown(event, -MOVE_STEP, 0)} className="flex h-11 w-14 cursor-pointer items-center justify-center rounded-xl border border-[#cfc4b4] bg-[#ebe6dc] text-[#241c17] active:bg-[#dcd4c5]"><ArrowLeft className="h-5 w-5" /></button>
            <button type="button" aria-label="Mover abajo" onPointerDown={(event) => handleDPadPointerDown(event, 0, MOVE_STEP)} className="flex h-11 w-14 cursor-pointer items-center justify-center rounded-xl border border-[#cfc4b4] bg-[#ebe6dc] text-[#241c17] active:bg-[#dcd4c5]"><ArrowDown className="h-5 w-5" /></button>
            <button type="button" aria-label="Mover a la derecha" onPointerDown={(event) => handleDPadPointerDown(event, MOVE_STEP, 0)} className="flex h-11 w-14 cursor-pointer items-center justify-center rounded-xl border border-[#cfc4b4] bg-[#ebe6dc] text-[#241c17] active:bg-[#dcd4c5]"><ArrowRight className="h-5 w-5" /></button>
          </div>
        </>
      )}

      {completed && (
        <div className="space-y-3">
          <div className="rounded-xl border border-[#e49cb0] bg-[#f2b5c4]/35 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#b83b36]">
              <Sparkles className="h-4 w-4" />
              ¡Tesoro encontrado!
            </div>
            <p className="mt-1 text-sm font-black leading-relaxed text-[#241c17]">{MEMORY_HUNT_FINAL_MESSAGE}</p>
          </div>
          <button
            type="button"
            onClick={resetGame}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#3d5c52] px-4 py-2.5 text-sm font-bold text-[#f4f1ea]"
          >
            <RotateCcw className="h-4 w-4" />
            Buscar otra vez
          </button>
        </div>
      )}
    </div>
  )
}

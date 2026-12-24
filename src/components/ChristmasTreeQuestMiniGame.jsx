import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  MessageCircle,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { CHRISTMAS_TREE_QUEST_CONFIG } from '../config/minigames'

const BOARD_WIDTH = 320
const BOARD_HEIGHT = 180
const MOVE_STEP = 6
const START_SUSAN = { x: 46, y: 86 }
const START_RAFA = { x: 53, y: 86 }
const TREE_POS = { x: 50, y: 46 }

const COUPLE_CHAT_LINES = [
  'Rafa: “¡Ese riff navideño sí que prende las luces!”',
  'Susan: “Contigo hasta el final de los mapas ♡”',
  'Rafa: “Cada adorno que juntamos vale por este diciembre.”',
]

function pixel(ctx, x, y, width, height, color) {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x), Math.round(y), width, height)
}

function getFacing(dx, dy) {
  if (Math.abs(dx) >= Math.abs(dy)) return dx < 0 ? 'left' : 'right'
  return dy < 0 ? 'up' : 'down'
}

function drawCharacter(ctx, x, y, facing, frame, isWaiting) {
  const px = Math.round(x)
  const py = Math.round(y)
  const bob = frame ? 1 : 0
  const skin = '#f0c49d'
  const hair = isWaiting ? '#47372f' : '#450a0a'
  const shirt = '#171719'
  const sleeve = isWaiting ? shirt : skin
  const pants = isWaiting ? '#414247' : '#a9d8ed'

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
  pixel(ctx, px - 8, py - 8 - bob, 3, 5, sleeve)
  pixel(ctx, px + 5, py - 8 - bob, 3, 5, sleeve)
  pixel(ctx, px - 8, py - 3 - bob, 3, 2, skin)
  pixel(ctx, px + 5, py - 3 - bob, 3, 2, skin)
  pixel(ctx, px - 5, py - 1 - bob, 4, 6 + bob, pants)
  pixel(ctx, px + 1, py - 1 + bob, 4, 6 - bob, pants)
  if (!isWaiting) pixel(ctx, px - 3, py + bob, 2, 3, '#d3effa')
  pixel(ctx, px - 5, py + 4, 4, 2, '#efe2cd')
  pixel(ctx, px + 1, py + 4, 4, 2, '#efe2cd')
  if (!isWaiting) pixel(ctx, px + (facing === 'left' ? -6 : 3), py - 7, 3, 3, '#f2b5c4')
  ctx.font = 'bold 7px monospace'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fff9f2'
  ctx.fillText(isWaiting ? 'RAFA' : 'SUSAN', px, py - 22 - bob)
}

function drawBandMember(ctx, x, y, opts) {
  const px = Math.round(x)
  const py = Math.round(y)
  const bob = opts.bob ? 1 : 0

  pixel(ctx, px - 6, py + 1, 12, 2, '#00000055')
  // Piernas
  pixel(ctx, px - 4, py - 5, 3, 6, opts.pants)
  pixel(ctx, px + 1, py - 5, 3, 6, opts.pants)
  // Torso
  pixel(ctx, px - 5, py - 13 - bob, 10, 8, opts.shirt)
  // Cabeza y cabello
  pixel(ctx, px - 4, py - 20 - bob, 8, 7, '#f0c49d')
  pixel(ctx, px - 5, py - 21 - bob, 10, 3, opts.hair)
  // Ojos
  pixel(ctx, px - 2, py - 17 - bob, 1, 2, '#241c17')
  pixel(ctx, px + 2, py - 17 - bob, 1, 2, '#241c17')

  // Instrumento opcional
  if (opts.instrument === 'guitar') {
    pixel(ctx, px - 7, py - 11 - bob, 14, 5, '#d97706')
    pixel(ctx, px + 5, py - 13 - bob, 5, 2, '#cbd5e1')
  } else if (opts.instrument === 'bass') {
    pixel(ctx, px - 7, py - 11 - bob, 14, 5, '#991b1b')
    pixel(ctx, px - 9, py - 13 - bob, 4, 2, '#94a3b8')
  } else if (opts.instrument === 'mic') {
    pixel(ctx, px + 6, py - 18, 2, 18, '#94a3b8')
    pixel(ctx, px + 5, py - 19, 4, 3, '#334155')
  }
}

function drawCrowdMember(ctx, x, y, shirt, hair, armUp) {
  const px = Math.round(x)
  const py = Math.round(y)
  const bob = armUp ? 1 : 0

  pixel(ctx, px - 5, py + 1, 10, 2, '#00000044')
  pixel(ctx, px - 4, py - 11 - bob, 8, 11, shirt)
  pixel(ctx, px - 4, py - 18 - bob, 8, 7, '#e8b994')
  pixel(ctx, px - 5, py - 19 - bob, 10, 3, hair)
  if (armUp) {
    pixel(ctx, px - 6, py - 16 - bob, 2, 6, '#e8b994')
    pixel(ctx, px + 4, py - 15 - bob, 2, 5, '#e8b994')
  }
}

function drawConcertStage(ctx, flicker) {
  // Fondo de tocada cálida
  pixel(ctx, 0, 0, 320, 86, '#161c2e')
  pixel(ctx, 0, 56, 320, 30, '#23243b')

  // Truss y luces parpadeantes
  pixel(ctx, 22, 14, 276, 3, '#475569')
  for (let i = 0; i < 7; i++) {
    const lx = 36 + i * 41
    const c = flicker
      ? (i % 2 === 0 ? '#ffe082' : '#f2b5c4')
      : (i % 2 === 0 ? '#ff595e' : '#72efdd')
    pixel(ctx, lx - 2, 17, 4, 4, '#1e293b')
    pixel(ctx, lx - 2, 21, 4, 3, c)
    pixel(ctx, lx - 8, 24, 20, 2, `${c}22`)
  }

  // Parlantes laterales a la altura del tablado
  for (const sx of [16, 282]) {
    pixel(ctx, sx, 54, 22, 34, '#1e2229')
    pixel(ctx, sx + 3, 58, 16, 26, '#2f3640')
    pixel(ctx, sx + 11, 66, 5, 5, '#0f172a')
    pixel(ctx, sx + 11, 78, 6, 6, '#0f172a')
  }

  // Tablado bajito (a la altura de las personas)
  pixel(ctx, 40, 78, 240, 14, '#3a2a2e')
  pixel(ctx, 38, 76, 244, 3, '#b83b36')

  // Batería atrás en el tablado
  pixel(ctx, 146, 66, 28, 12, '#7f1d1d')
  pixel(ctx, 150, 61, 7, 6, '#cbd5e1')
  pixel(ctx, 163, 61, 7, 6, '#cbd5e1')
  pixel(ctx, 142, 59, 10, 2, '#f4c542')
  pixel(ctx, 168, 59, 10, 2, '#f4c542')

  // Banda tocando en el escenario
  drawBandMember(ctx, 96, 77, {
    shirt: '#3d5c52',
    pants: '#1e293b',
    hair: '#292524',
    instrument: 'guitar',
    bob: flicker,
  })
  drawBandMember(ctx, 160, 75, {
    shirt: '#b83b36',
    pants: '#171719',
    hair: '#451a03',
    instrument: 'drums',
    bob: !flicker,
  })
  drawBandMember(ctx, 224, 77, {
    shirt: '#334155',
    pants: '#0f172a',
    hair: '#5c4033',
    instrument: 'mic',
    bob: flicker,
  })

  // Notas musicales
  const notes = [
    [82, flicker ? 45 : 49, '#ffe082'],
    [160, flicker ? 41 : 45, '#f2b5c4'],
    [238, flicker ? 46 : 42, '#72efdd'],
  ]
  for (const [nx, ny, nc] of notes) {
    pixel(ctx, nx, ny, 2, 6, nc)
    pixel(ctx, nx + 2, ny, 3, 2, nc)
    pixel(ctx, nx - 1, ny + 4, 3, 2, nc)
  }

  // Piso de la tocada y público
  pixel(ctx, 0, 92, 320, 88, '#4a4645')
  pixel(ctx, 0, 92, 320, 3, '#6b6563')

  const crowd = [
    [24, 114, '#7c2d12', '#292524', flicker],
    [52, 118, '#1e3a8a', '#451a03', !flicker],
    [84, 112, '#065f46', '#1c1917', flicker],
    [118, 116, '#9d174d', '#3f2e21', !flicker],
    [206, 115, '#92400e', '#171719', flicker],
    [240, 119, '#3730a3', '#4a3024', !flicker],
    [274, 113, '#6b21a8', '#292524', flicker],
    [298, 117, '#0f766e', '#3f2e21', !flicker],
  ]
  for (const [cx, cy, shirt, hair, armUp] of crowd) {
    drawCrowdMember(ctx, cx, cy, shirt, hair, armUp)
  }

  // Franja inferior para caminar con Susan y Rafa
  pixel(ctx, 0, 134, 320, 46, '#6b5e57')
  for (let x = 12; x < 320; x += 28) {
    pixel(ctx, x, 162 + (x % 10), 12, 2, '#475569')
  }
}

function drawMap(ctx, mapIndex, treeLit, flicker) {
  ctx.imageSmoothingEnabled = false

  if (mapIndex === 0) {
    drawConcertStage(ctx, flicker)
  } else if (mapIndex === 1) {
    pixel(ctx, 0, 0, 320, 58, '#1e2b3c')
    pixel(ctx, 0, 58, 320, 122, '#3d5c52')
    pixel(ctx, 0, 118, 320, 62, '#a89477')
    pixel(ctx, 0, 118, 320, 4, '#cfc0a6')

    pixel(ctx, 10, 28, 64, 90, '#6e473b')
    pixel(ctx, 246, 28, 64, 90, '#5a3c35')
    pixel(ctx, 22, 46, 40, 28, flicker ? '#fff1b5' : '#f4c542')
    pixel(ctx, 258, 46, 40, 28, '#f4c542')

    pixel(ctx, 84, 34, 152, 12, '#b83b36')
    for (let x = 84; x < 236; x += 16) pixel(ctx, x, 34, 8, 12, '#f4f1ea')
    pixel(ctx, 92, 46, 136, 36, '#273842')
    pixel(ctx, 98, 52, 124, 24, '#e9d8a6')
    pixel(ctx, 106, 76, 108, 6, '#8a5a3c')
  } else if (mapIndex === 2) {
    pixel(ctx, 0, 0, 320, 96, '#152238')
    pixel(ctx, 0, 56, 320, 40, '#223654')
    pixel(ctx, 234, 14, 30, 30, '#f8dda033')
    pixel(ctx, 238, 18, 22, 22, '#f4c542')
    pixel(ctx, 243, 23, 12, 12, '#fff6cc')
    for (let x = 0; x < 320; x += 40) {
      pixel(ctx, x, 68, 42, 28, '#3a506b')
      pixel(ctx, x + 14, 58, 16, 10, '#e8eef2')
    }
    pixel(ctx, 0, 92, 320, 88, '#5c7868')
    pixel(ctx, 0, 128, 320, 52, '#9e9786')
    pixel(ctx, 0, 92, 320, 4, '#cfd6d2')
    for (let x = 6, i = 0; x < 320; x += 22, i++) {
      pixel(ctx, x, 86, 4, 12, i % 2 === 0 ? '#8d9994' : '#6b7280')
    }
  } else {
    pixel(ctx, 0, 0, 320, 118, '#162436')
    pixel(ctx, 0, 118, 320, 62, '#486b58')
    pixel(ctx, 0, 130, 320, 50, '#b8a37e')
    if (treeLit) pixel(ctx, 96, 116, 128, 24, '#f4c54233')
    for (const [lx, ly] of [[42, 74], [278, 74]]) {
      pixel(ctx, lx - 2, ly, 4, 46, '#3e4846')
      pixel(ctx, lx - 6, ly - 8, 12, 9, treeLit || flicker ? '#ffe082' : '#9aa5a0')
    }
  }
}

function drawQuestTree(ctx, lit, flicker) {
  const x = 160
  const y = 118

  pixel(ctx, x - 36, y + 8, 72, 10, '#00000044')
  pixel(ctx, x - 8, y - 2, 16, 20, '#6b472e')

  pixel(ctx, x - 44, y - 10, 88, 22, '#23593d')
  pixel(ctx, x - 35, y - 28, 70, 22, '#2b6b49')
  pixel(ctx, x - 24, y - 46, 48, 22, '#357d56')
  pixel(ctx, x - 14, y - 62, 28, 18, '#429166')

  pixel(ctx, x - 38, y - 10, 20, 3, '#eef6f7')
  pixel(ctx, x + 18, y - 10, 18, 3, '#eef6f7')
  pixel(ctx, x - 22, y - 46, 14, 3, '#eef6f7')

  pixel(ctx, x - 5, y - 74, 10, 10, lit ? '#ffd166' : '#6b7280')
  if (lit) {
    pixel(ctx, x - 9, y - 70, 18, 2, '#fff3b0')
    pixel(ctx, x - 1, y - 78, 2, 18, '#fff3b0')
  }

  if (lit) {
    const palette = flicker
      ? ['#ff595e', '#ffd166', '#f2b5c4', '#72efdd']
      : ['#ffd166', '#ff595e', '#72efdd', '#f2b5c4']
    const lights = [
      [x - 28, y - 2], [x - 10, y + 6], [x + 12, y + 5], [x + 29, y - 3],
      [x - 20, y - 20], [x + 2, y - 15], [x + 21, y - 21],
      [x - 12, y - 38], [x + 11, y - 36], [x, y - 53],
    ]
    lights.forEach(([lx, ly], i) => {
      pixel(ctx, lx - 2, ly - 2, 5, 5, palette[(i + (flicker ? 1 : 0)) % palette.length])
      pixel(ctx, lx - 1, ly - 1, 2, 2, '#ffffff')
    })
  }
}

export default function ChristmasTreeQuestMiniGame({ onGameCompleted }) {
  const canvasRef = useRef(null)
  const playerRef = useRef(START_SUSAN)
  const rafaelRef = useRef(START_RAFA)
  const targetRef = useRef(null)
  const collectedRef = useRef([])
  const completedRef = useRef(false)

  const [status, setStatus] = useState('idle')
  const [mapIndex, setMapIndex] = useState(0)
  const [player, setPlayer] = useState(START_SUSAN)
  const [rafael, setRafael] = useState(START_RAFA)
  const [targetPos, setTargetPos] = useState(null)
  const [collectedIds, setCollectedIds] = useState([])
  const [paused, setPaused] = useState(false)
  const [continueReady, setContinueReady] = useState(false)
  const [itemPhrase, setItemPhrase] = useState('')
  const [facing, setFacing] = useState('up')
  const [walkingFrame, setWalkingFrame] = useState(0)
  const [treeLit, setTreeLit] = useState(false)
  const [nearTree, setNearTree] = useState(false)
  const [finalComplete, setFinalComplete] = useState(false)
  const [tick, setTick] = useState(0)
  const [chatIndex, setChatIndex] = useState(0)
  const [showChat, setShowChat] = useState(false)

  const map = CHRISTMAS_TREE_QUEST_CONFIG.maps[mapIndex]
  const flicker = Math.floor(tick / 500) % 2 === 0

  function placeCouple(susanPos, rafaPos) {
    playerRef.current = susanPos
    rafaelRef.current = rafaPos
    setPlayer(susanPos)
    setRafael(rafaPos)
  }

  function resetGame() {
    targetRef.current = null
    collectedRef.current = []
    completedRef.current = false
    placeCouple(START_SUSAN, START_RAFA)
    setTargetPos(null)
    setMapIndex(0)
    setCollectedIds([])
    setPaused(false)
    setContinueReady(false)
    setItemPhrase('')
    setFacing('up')
    setWalkingFrame(0)
    setTreeLit(false)
    setNearTree(false)
    setFinalComplete(false)
    setShowChat(false)
    setStatus('playing')
  }

  function moveTo(target) {
    if (status !== 'playing' || paused || finalComplete) return
    const current = playerRef.current
    const dx = target.x - current.x
    const dy = target.y - current.y
    if (Math.hypot(dx, dy) < 0.1) return
    setFacing(getFacing(dx, dy))
    const nextTarget = {
      x: Math.max(8, Math.min(90, target.x)),
      y: Math.max(22, Math.min(86, target.y)),
    }
    targetRef.current = nextTarget
    setTargetPos(nextTarget)
  }

  function moveBy(dx, dy) {
    moveTo({ x: playerRef.current.x + dx, y: playerRef.current.y + dy })
  }

  function handlePointerDown(event) {
    if (status !== 'playing' || paused || finalComplete) return
    event.preventDefault()
    const rect = event.currentTarget.getBoundingClientRect()
    moveTo({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    })
  }

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTick((prev) => (prev + 500) % 10000)
    }, 500)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!ctx) return

    drawMap(ctx, mapIndex, treeLit, flicker)
    if (mapIndex === 3) drawQuestTree(ctx, treeLit, flicker)

    map.items.forEach((item) => {
      if (collectedIds.includes(item.id) || mapIndex === 3) return
      const px = (item.x / 100) * BOARD_WIDTH
      const py = (item.y / 100) * BOARD_HEIGHT
      pixel(ctx, px - 6, py - 6, 12, 12, '#fff2bd')
      ctx.font = '13px monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#fff9f2'
      ctx.fillText(map.itemIcon, px, py)
      ctx.textBaseline = 'alphabetic'
    })

    const duo = [
      { x: (player.x / 100) * BOARD_WIDTH, y: (player.y / 100) * BOARD_HEIGHT, isWaiting: false },
      { x: (rafael.x / 100) * BOARD_WIDTH, y: (rafael.y / 100) * BOARD_HEIGHT, isWaiting: true },
    ].sort((a, b) => a.y - b.y)

    duo.forEach((person) => {
      drawCharacter(ctx, person.x, person.y, facing, walkingFrame, person.isWaiting)
    })
  }, [mapIndex, map, collectedIds, player, rafael, facing, walkingFrame, treeLit, flicker])

  useEffect(() => {
    if (status !== 'playing' || paused || finalComplete || !targetPos) return undefined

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
      const step = Math.min(distance, elapsed * 0.035)
      const deltaX = (dx / distance) * step
      const deltaY = (dy / distance) * step
      const next = { x: current.x + deltaX, y: current.y + deltaY }

      const currentRafa = rafaelRef.current
      let nextRafa = {
        x: Math.max(12, Math.min(96, currentRafa.x + deltaX)),
        y: Math.max(22, Math.min(86, currentRafa.y + deltaY)),
      }

      const coupleDx = nextRafa.x - next.x
      const coupleDy = nextRafa.y - next.y
      const coupleDistance = Math.hypot(coupleDx, coupleDy)
      if (coupleDistance > 7) {
        nextRafa = {
          x: Math.max(12, Math.min(96, nextRafa.x - (coupleDx / coupleDistance) * (coupleDistance - 7))),
          y: Math.max(22, Math.min(86, nextRafa.y - (coupleDy / coupleDistance) * (coupleDistance - 7))),
        }
      }

      playerRef.current = next
      rafaelRef.current = nextRafa
      setPlayer(next)
      setRafael(nextRafa)
      setWalkingFrame(Math.floor((next.x + next.y) / 5) % 2)

      if (mapIndex === 3) {
        setNearTree(Math.hypot(next.x - TREE_POS.x, next.y - TREE_POS.y) <= 13)
      } else {
        map.items.forEach((item) => {
          if (collectedRef.current.includes(item.id)) return
          if (Math.hypot(next.x - item.x, next.y - item.y) <= 6.5) {
            const nextCollected = [...collectedRef.current, item.id]
            collectedRef.current = nextCollected
            setCollectedIds(nextCollected)
            setItemPhrase(item.phrase || map.phrase)
            setPaused(true)
            setContinueReady(false)
            targetRef.current = null
            setTargetPos(null)
          }
        })
      }

      frameId = window.requestAnimationFrame(walk)
    }

    frameId = window.requestAnimationFrame(walk)
    return () => window.cancelAnimationFrame(frameId)
  }, [targetPos, status, paused, finalComplete, mapIndex, map])

  useEffect(() => {
    if (status !== 'playing' || paused || finalComplete) return undefined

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
  }, [status, paused, finalComplete])

  useEffect(() => {
    if (!paused) {
      setContinueReady(false)
      return undefined
    }
    setContinueReady(false)
    const timer = window.setTimeout(() => setContinueReady(true), 1500)
    return () => window.clearTimeout(timer)
  }, [paused])

  function handleContinue() {
    if (!continueReady) return
    setPaused(false)
    setItemPhrase('')

    if (collectedRef.current.length >= map.required && mapIndex < CHRISTMAS_TREE_QUEST_CONFIG.maps.length - 1) {
      collectedRef.current = []
      setCollectedIds([])
      setMapIndex((index) => index + 1)
      placeCouple(START_SUSAN, START_RAFA)
      setFacing('up')
    }
  }

  function lightTree() {
    if (!nearTree || finalComplete) return
    setTreeLit(true)
    setFinalComplete(true)
    if (!completedRef.current) {
      completedRef.current = true
      onGameCompleted?.()
    }
  }

  const inventory = {
    lights: mapIndex > 0 ? 3 : collectedIds.length,
    ornaments: mapIndex > 1 ? 3 : mapIndex === 1 ? collectedIds.length : 0,
    star: mapIndex > 2 ? 1 : 0,
  }

  function handleDPad(event, dx, dy) {
    event.preventDefault()
    moveBy(dx, dy)
  }

  return (
    <div
      onContextMenu={(event) => event.preventDefault()}
      className="space-y-3 rounded-2xl border-2 border-[#cfc4b4] bg-white p-3 sm:p-4 select-none [-webkit-touch-callout:none]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#b83b36]">Minijuego · Día 25</p>
          <h3 className="truncate text-sm font-black text-[#241c17] sm:text-base">Camino al Árbol 🎄</h3>
        </div>
        <div className="flex shrink-0 items-center gap-1 text-[10px] font-black text-[#352920]">
          <span className="rounded-full border border-[#cfc4b4] bg-[#f4f1ea] px-2 py-1">💡 {inventory.lights}/3</span>
          <span className="rounded-full border border-[#cfc4b4] bg-[#f4f1ea] px-2 py-1">🎄 {inventory.ornaments}/3</span>
          <span className="rounded-full border border-[#cfc4b4] bg-[#f4f1ea] px-2 py-1">⭐ {inventory.star}/1</span>
        </div>
      </div>

      {status === 'playing' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#5d4e42]">
            <span>Mapa {mapIndex + 1}/4 · {mapIndex === 0 ? 'Tocada · Luces' : map.name}</span>
            {mapIndex < 3 ? (
              <span>{collectedIds.length}/{map.required}</span>
            ) : (
              <span>{nearTree ? 'Árbol listo' : 'Acércate al árbol'}</span>
            )}
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[#eee8dd]">
            <div
              className="h-full rounded-full bg-[#b83b36] transition-[width] duration-300"
              style={{
                width: `${
                  ((mapIndex + (mapIndex < 3 ? collectedIds.length / map.required : nearTree ? 1 : 0)) / 4) * 100
                }%`,
              }}
            />
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border-2 border-[#cfc4b4] bg-[#162436]">
        <canvas
          ref={canvasRef}
          width={BOARD_WIDTH}
          height={BOARD_HEIGHT}
          role="button"
          tabIndex={0}
          aria-label="Camino al árbol de Navidad. Toca el mapa para caminar juntos."
          onPointerDown={handlePointerDown}
          className="block h-auto w-full cursor-crosshair [image-rendering:pixelated]"
          style={{ aspectRatio: '16 / 9', touchAction: 'none' }}
        />
      </div>

      {status === 'idle' && (
        <div className="space-y-3">
          <p className="text-xs leading-relaxed text-[#5d4e42]">
            Empiezan en una tocada navideña para rescatar las luces del escenario, luego juntan esferas y la estrella para encender el árbol.
          </p>
          <button
            type="button"
            onClick={resetGame}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#b83b36] px-4 py-3 text-sm font-bold text-white"
          >
            <Play className="h-4 w-4 fill-current" />
            Comenzar recorrido
          </button>
        </div>
      )}

      {status === 'playing' && paused && (
        <div className="space-y-2">
          <div className="rounded-xl border border-[#e49cb0] bg-[#f2b5c4]/30 px-3 py-3">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#b83b36]">
              Rafa & Susan · Objeto encontrado
            </p>
            <p className="mt-1 text-xs text-[#352920]">{itemPhrase}</p>
          </div>
          <button
            type="button"
            onClick={handleContinue}
            disabled={!continueReady}
            className="w-full cursor-pointer rounded-xl bg-[#b83b36] px-4 py-2.5 text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60"
          >
            {continueReady ? 'Continuar' : 'Cargando...'}
          </button>
        </div>
      )}

      {status === 'playing' && !paused && mapIndex === 3 && !finalComplete && (
        <div className="space-y-2">
          {nearTree && (
            <p className="rounded-xl border border-[#e49cb0] bg-[#fff7f4] px-3 py-2 text-xs font-semibold text-[#352920]">
              Rafa: “¡Ya está listo!” · Susan: “¡Enciéndelo!”
            </p>
          )}
          <button
            type="button"
            onClick={lightTree}
            disabled={!nearTree}
            className="w-full cursor-pointer rounded-xl bg-[#3d5c52] px-4 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {nearTree ? 'Encender árbol ✨' : 'Acércate al árbol para encenderlo'}
          </button>
        </div>
      )}

      {status === 'playing' && !paused && !finalComplete && (
        <>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[#5d4e42]">
              {mapIndex === 0
                ? 'Caminen por la tocada y recojan las luces del escenario.'
                : mapIndex < 3
                  ? `Caminen juntos para recoger ${map.itemName}.`
                  : 'Lleguen juntos frente al árbol.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setShowChat(true)
                setChatIndex((i) => (i + 1) % COUPLE_CHAT_LINES.length)
              }}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#cfc4b4] bg-[#f4f1ea] px-2.5 py-1.5 text-[11px] font-bold text-[#352920]"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#b83b36]" />
              Hablar
            </button>
          </div>

          {showChat && (
            <p className="rounded-xl border border-[#e3dcd0] bg-[#f8f5ef] px-3 py-2 text-xs italic text-[#352920]">
              {COUPLE_CHAT_LINES[chatIndex]}
            </p>
          )}

          <div className="grid grid-cols-3 grid-rows-2 place-items-center gap-1.5" aria-label="Controles de movimiento">
            <span />
            <button type="button" aria-label="Mover arriba" onPointerDown={(e) => handleDPad(e, 0, -MOVE_STEP)} className="flex h-11 w-14 cursor-pointer items-center justify-center rounded-xl border border-[#cfc4b4] bg-[#ebe6dc]"><ArrowUp className="h-5 w-5" /></button>
            <span />
            <button type="button" aria-label="Mover izquierda" onPointerDown={(e) => handleDPad(e, -MOVE_STEP, 0)} className="flex h-11 w-14 cursor-pointer items-center justify-center rounded-xl border border-[#cfc4b4] bg-[#ebe6dc]"><ArrowLeft className="h-5 w-5" /></button>
            <button type="button" aria-label="Mover abajo" onPointerDown={(e) => handleDPad(e, 0, MOVE_STEP)} className="flex h-11 w-14 cursor-pointer items-center justify-center rounded-xl border border-[#cfc4b4] bg-[#ebe6dc]"><ArrowDown className="h-5 w-5" /></button>
            <button type="button" aria-label="Mover derecha" onPointerDown={(e) => handleDPad(e, MOVE_STEP, 0)} className="flex h-11 w-14 cursor-pointer items-center justify-center rounded-xl border border-[#cfc4b4] bg-[#ebe6dc]"><ArrowRight className="h-5 w-5" /></button>
          </div>
        </>
      )}

      {finalComplete && (
        <div className="relative overflow-hidden rounded-2xl border-2 border-[#e49cb0] bg-[#fff7f4] px-4 py-6 text-center">
          {Array.from({ length: 24 }).map((_, index) => (
            <span
              key={index}
              className="quest-confetti absolute"
              style={{
                left: `${(index * 37) % 100}%`,
                top: '-8%',
                color: ['#b83b36', '#f2b5c4', '#f4c542', '#3d5c52'][index % 4],
                animationDelay: `${(index % 8) * 0.12}s`,
              }}
              aria-hidden="true"
            >
              {index % 3 === 0 ? '✦' : '●'}
            </span>
          ))}
          <div className="relative z-10 space-y-2">
            <Sparkles className="mx-auto h-9 w-9 animate-pulse text-[#f4c542]" />
            <p className="text-xl font-black text-[#241c17]">¡Feliz Navidad!</p>
            <p className="whitespace-pre-line text-sm leading-relaxed text-[#352920]">
              {CHRISTMAS_TREE_QUEST_CONFIG.finalMessage}
            </p>
            <button
              type="button"
              onClick={resetGame}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#b83b36] px-4 py-2.5 text-sm font-bold text-white"
            >
              <RotateCcw className="h-4 w-4" />
              Volver a jugar
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes quest-confetti-fall {
          0% { transform: translate3d(0,-20px,0) rotate(0deg); opacity: 0; }
          10% { opacity: 1; }
          100% { transform: translate3d(12px,280px,0) rotate(540deg); opacity: 0; }
        }
        .quest-confetti {
          position: absolute;
          animation-name: quest-confetti-fall;
          animation-duration: 2.5s;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
          font-size: 11px;
        }
      `}</style>
    </div>
  )
}
import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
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
const TREE_POS = { x: 50, y: 42 }

const STAGE_CONTAINERS = [
  {
    id: 'staff-box',
    kind: 'box',
    x: 122,
    y: 128,
    dialogue: 'Rafa: “¡Wii primera luz rescatada!” · Susan: “Mira cómo brilla :D”',
  },
  {
    id: 'speaker-rack',
    kind: 'rack',
    x: 44,
    y: 96,
    dialogue: 'Susan: “Estaban bien escondidas las luces.” · Rafa: “Sip demasiado mi amor ><”',
  },
  {
    id: 'xmas-chest',
    kind: 'chest',
    x: 274,
    y: 96,
    dialogue: 'Rafa: “Estaba en el baúl quien lo diria.” · Susan: “Sip ya falta poquito.”',
  },
  {
    id: 'food-cart-light',
    kind: 'cart',
    x: 268,
    y: 154,
    dialogue: 'Rafa: “¡Al fin tenemos todas las luces <3!” · Susan: “Si mi amor vamos por lo demás para el arbol.”',
  },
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
  pixel(ctx, px - 4, py - 5, 3, 6, opts.pants)
  pixel(ctx, px + 1, py - 5, 3, 6, opts.pants)
  pixel(ctx, px - 5, py - 13 - bob, 10, 8, opts.shirt)
  pixel(ctx, px - 7, py - 12 - bob, 2, 5, '#f0c49d')
  pixel(ctx, px + 5, py - 12 - bob, 2, 5, '#f0c49d')
  pixel(ctx, px - 4, py - 20 - bob, 8, 7, '#f0c49d')
  pixel(ctx, px - 5, py - 21 - bob, 10, 3, opts.hair)
  pixel(ctx, px - 2, py - 17 - bob, 1, 2, '#241c17')
  pixel(ctx, px + 2, py - 17 - bob, 1, 2, '#241c17')

  if (opts.instrument === 'guitar') {
    pixel(ctx, px - 2, py - 13 - bob, 4, 4, '#78350f')
    pixel(ctx, px - 8, py - 11 - bob, 6, 5, '#d97706')
    pixel(ctx, px - 6, py - 10 - bob, 2, 2, '#fef3c7')
    pixel(ctx, px + 2, py - 12 - bob, 8, 2, '#cbd5e1')
    pixel(ctx, px + 9, py - 13 - bob, 3, 3, '#475569')
  } else if (opts.instrument === 'bass') {
    pixel(ctx, px - 2, py - 13 - bob, 4, 4, '#450a0a')
    pixel(ctx, px + 2, py - 11 - bob, 6, 5, '#b91c1c')
    pixel(ctx, px + 4, py - 10 - bob, 2, 2, '#fecaca')
    pixel(ctx, px - 11, py - 12 - bob, 9, 2, '#94a3b8')
    pixel(ctx, px - 13, py - 13 - bob, 3, 3, '#1e293b')
  } else if (opts.instrument === 'drums') {
    pixel(ctx, px - 10, py - 15 - bob, 5, 2, '#fde68a')
    pixel(ctx, px + 5, py - 14 + bob, 5, 2, '#fde68a')
  } else if (opts.instrument === 'mic') {
    pixel(ctx, px + 6, py - 19, 2, 19, '#94a3b8')
    pixel(ctx, px + 5, py - 21, 4, 3, '#334155')
    pixel(ctx, px + 6, py - 22, 2, 1, '#f8fafc')
  }
}

function drawCrowdMember(ctx, x, y, shirt, hair, armUp, hatColor) {
  const px = Math.round(x)
  const py = Math.round(y)
  const bob = armUp ? 1 : 0

  pixel(ctx, px - 5, py + 1, 10, 2, '#00000044')
  pixel(ctx, px - 4, py - 11 - bob, 8, 11, shirt)
  pixel(ctx, px - 4, py - 18 - bob, 8, 7, '#e8b994')
  pixel(ctx, px - 5, py - 19 - bob, 10, 3, hair)

  if (hatColor) {
    pixel(ctx, px - 4, py - 22 - bob, 8, 3, hatColor)
    pixel(ctx, px + 3, py - 24 - bob, 3, 3, '#f8fafc')
  }

  if (armUp) {
    pixel(ctx, px - 6, py - 17 - bob, 2, 6, '#e8b994')
    pixel(ctx, px + 4, py - 16 - bob, 2, 5, '#e8b994')
  }
}

function drawStaffBooth(ctx, flicker) {
  const x = 160
  const y = 114

  pixel(ctx, x - 22, y - 8, 44, 14, '#1e293b')
  pixel(ctx, x - 20, y - 6, 40, 4, '#0f172a')
  const leds = ['#ff595e', '#ffd166', '#72efdd', '#f2b5c4', '#ffe082']
  leds.forEach((col, i) => {
    pixel(ctx, x - 17 + i * 7, y - 5, 4, 2, flicker ? col : leds[(i + 2) % leds.length])
  })

  drawBandMember(ctx, x, y - 6, {
    shirt: '#f59e0b',
    pants: '#1e293b',
    hair: '#292524',
    instrument: 'none',
    bob: flicker,
  })

  pixel(ctx, x - 28, y - 16, 2, 24, '#94a3b8')
  pixel(ctx, x + 26, y - 16, 2, 24, '#94a3b8')
  pixel(ctx, x - 28, y - 16, 56, 2, '#cbd5e1')
  pixel(ctx, x - 28, y + 6, 56, 2, '#cbd5e1')
  for (let rx = x - 22; rx <= x + 22; rx += 6) {
    pixel(ctx, rx, y - 15, 1, 22, '#64748b')
  }
}

function drawContainer(ctx, item, flicker, found) {
  const px = Math.round(item.x)
  const py = Math.round(item.y)

  pixel(ctx, px - 12, py + 5, 24, 3, '#00000055')

  if (item.kind === 'box') {
    pixel(ctx, px - 10, py - 6, 20, 11, '#8b5a2b')
    pixel(ctx, px - 11, py - 8, 22, 3, '#a47148')
    pixel(ctx, px - 6, py - 2, 12, 3, '#f4c542')
  } else if (item.kind === 'rack') {
    pixel(ctx, px - 11, py - 8, 22, 13, '#334155')
    pixel(ctx, px - 9, py - 6, 18, 9, '#1e293b')
    pixel(ctx, px - 11, py - 8, 3, 3, '#cbd5e1')
    pixel(ctx, px + 8, py - 8, 3, 3, '#cbd5e1')
    pixel(ctx, px - 11, py + 2, 3, 3, '#cbd5e1')
    pixel(ctx, px + 8, py + 2, 3, 3, '#cbd5e1')
    pixel(ctx, px - 6, py - 3, 12, 2, '#72efdd')
  } else if (item.kind === 'chest') {
    pixel(ctx, px - 11, py - 6, 22, 11, '#5c2c16')
    pixel(ctx, px - 12, py - 9, 24, 4, '#7c3f1d')
    pixel(ctx, px - 11, py - 5, 2, 10, '#f4c542')
    pixel(ctx, px + 9, py - 5, 2, 10, '#f4c542')
    pixel(ctx, px - 2, py - 3, 4, 4, '#ffd166')
  } else if (item.kind === 'cart') {
    pixel(ctx, px - 17, py - 4, 34, 11, '#f4f1ea')
    pixel(ctx, px - 15, py - 2, 18, 5, '#7c2d12')
    for (let sx = -18; sx < 18; sx += 6) {
      pixel(ctx, px + sx, py - 12, 6, 8, (sx / 6) % 2 === 0 ? '#b83b36' : '#fff8f0')
    }
    pixel(ctx, px - 14, py + 7, 5, 5, '#1e293b')
    pixel(ctx, px + 9, py + 7, 5, 5, '#1e293b')
    pixel(ctx, px - 13, py + 8, 3, 3, '#cbd5e1')
    pixel(ctx, px + 10, py + 8, 3, 3, '#cbd5e1')

    if (!found) {
      const bulbColors = flicker
        ? ['#ffe082', '#ff595e', '#72efdd', '#f2b5c4', '#ffe082']
        : ['#ff595e', '#ffe082', '#f2b5c4', '#72efdd', '#ff595e']
      bulbColors.forEach((col, i) => {
        pixel(ctx, px - 14 + i * 7, py - 14, 3, 3, col)
      })
    }
  }

  if (item.kind !== 'cart' && !found) {
    const glow = flicker ? '#fff3b0' : '#f2b5c4'
    pixel(ctx, px + 8, py - 9, 2, 2, glow)
    pixel(ctx, px - 10, py - 8, 1, 2, '#ffe082')
  }
}

function drawConcertStage(ctx, flicker) {
  pixel(ctx, 0, 0, 320, 86, '#161c2e')
  pixel(ctx, 0, 56, 320, 30, '#23243b')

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

  for (const sx of [16, 282]) {
    pixel(ctx, sx, 54, 22, 34, '#1e2229')
    pixel(ctx, sx + 3, 58, 16, 26, '#2f3640')
    pixel(ctx, sx + 11, 66, 5, 5, '#0f172a')
    pixel(ctx, sx + 11, 78, 6, 6, '#0f172a')
  }

  pixel(ctx, 40, 78, 240, 14, '#3a2a2e')
  pixel(ctx, 38, 76, 244, 3, '#b83b36')

  pixel(ctx, 144, 66, 32, 12, '#7f1d1d')
  pixel(ctx, 148, 61, 8, 6, '#cbd5e1')
  pixel(ctx, 164, 61, 8, 6, '#cbd5e1')
  pixel(ctx, 140, 59, 11, 2, '#f4c542')
  pixel(ctx, 169, 59, 11, 2, '#f4c542')

  drawBandMember(ctx, 76, 77, {
    shirt: '#3d5c52',
    pants: '#1e293b',
    hair: '#292524',
    instrument: 'guitar',
    bob: flicker,
  })
  drawBandMember(ctx, 158, 75, {
    shirt: '#b83b36',
    pants: '#171719',
    hair: '#451a03',
    instrument: 'drums',
    bob: !flicker,
  })
  drawBandMember(ctx, 212, 77, {
    shirt: '#7c2d12',
    pants: '#0f172a',
    hair: '#1c1917',
    instrument: 'bass',
    bob: flicker,
  })
  drawBandMember(ctx, 254, 77, {
    shirt: '#334155',
    pants: '#0f172a',
    hair: '#5c4033',
    instrument: 'mic',
    bob: !flicker,
  })

  const notes = [
    [68, flicker ? 43 : 47, '#ffe082'],
    [158, flicker ? 40 : 44, '#f2b5c4'],
    [214, flicker ? 44 : 40, '#72efdd'],
    [264, flicker ? 46 : 42, '#ffe082'],
  ]
  for (const [nx, ny, nc] of notes) {
    pixel(ctx, nx, ny, 2, 6, nc)
    pixel(ctx, nx + 2, ny, 3, 2, nc)
    pixel(ctx, nx - 1, ny + 4, 3, 2, nc)
  }

  pixel(ctx, 0, 92, 320, 88, '#4a4645')
  pixel(ctx, 0, 92, 320, 3, '#6b6563')

  const backCrowd = [
    [16, 108, '#7c2d12', '#292524', false, '#b83b36'],
    [68, 108, '#065f46', '#1c1917', !flicker, null],
    [96, 109, '#9d174d', '#3f2e21', flicker, '#3d5c52'],
    [226, 109, '#3730a3', '#4a3024', !flicker, '#b83b36'],
    [254, 108, '#6b21a8', '#292524', flicker, null],
    [306, 108, '#b91c1c', '#1c1917', flicker, null],
  ]
  for (const [cx, cy, shirt, hair, armUp, hatColor] of backCrowd) {
    drawCrowdMember(ctx, cx, cy, shirt, hair, armUp, hatColor)
  }

  drawStaffBooth(ctx, flicker)

  const sideCrowd = [
    [18, 127, '#0f766e', '#292524', flicker, null],
    [76, 128, '#9d174d', '#451a03', !flicker, '#b83b36'],
    [244, 128, '#1e3a8a', '#1c1917', flicker, null],
    [303, 127, '#92400e', '#3f2e21', !flicker, '#3d5c52'],
  ]
  for (const [cx, cy, shirt, hair, armUp, hatColor] of sideCrowd) {
    drawCrowdMember(ctx, cx, cy, shirt, hair, armUp, hatColor)
  }

  pixel(ctx, 0, 134, 320, 46, '#6b5e57')
  for (let x = 12, i = 0; x < 320; x += 28, i++) {
    pixel(ctx, x, 162 + (x % 10), 12, 2, '#475569')
  }
}

function drawMap(ctx, mapIndex, treeLit, flicker) {
  ctx.imageSmoothingEnabled = false

  if (mapIndex === 0) {
    drawConcertStage(ctx, flicker)
  } else if (mapIndex === 1) {
    drawParkMap(ctx, flicker)
  } else if (mapIndex === 2) {
    drawSunMiradorMap(ctx, flicker)
  } else {
    drawFinalTreeScene(ctx, flicker, treeLit)
  }
}

function drawFinalTreeScene(ctx, flicker, treeLit) {
  pixel(ctx, 0, 0, 320, 118, '#10172c')
  pixel(ctx, 0, 118, 320, 62, '#263a38')

  const stars = [
    [18, 18], [46, 32], [74, 14], [112, 24], [144, 12], [176, 31],
    [208, 16], [238, 27], [278, 13], [306, 36], [92, 48], [260, 50],
  ]
  stars.forEach(([x, y], index) => {
    pixel(ctx, x, y, flicker && index % 3 === 0 ? 3 : 2, flicker && index % 3 === 0 ? 3 : 2, '#fff8dc')
  })

  for (let y = 72, i = 0; y < 118; y += 12, i++) {
    pixel(ctx, 0, y, 320, 12, i % 2 === 0 ? '#173327' : '#1d4030')
  }

  const leftTrees = [
    [18, 88, 0.75], [42, 78, 0.58], [68, 92, 0.68],
  ]
  const rightTrees = [
    [302, 88, 0.75], [278, 78, 0.58], [252, 92, 0.68],
  ]
  for (const [x, y, scale] of [...leftTrees, ...rightTrees]) {
    pixel(ctx, x - 2 * scale, y - 8 * scale, 4 * scale, 28 * scale, '#4a382d')
    pixel(ctx, x - 18 * scale, y - 22 * scale, 36 * scale, 18 * scale, '#224c36')
    pixel(ctx, x - 14 * scale, y - 36 * scale, 28 * scale, 18 * scale, '#2c6545')
    pixel(ctx, x - 8 * scale, y - 46 * scale, 16 * scale, 14 * scale, '#397b55')
  }

  pixel(ctx, 116, 112, 88, 68, '#b8a37e')
  pixel(ctx, 122, 112, 76, 68, '#d2c39f')
  pixel(ctx, 128, 112, 64, 68, '#bdad87')
  for (let y = 118; y < 178; y += 12) {
    pixel(ctx, 116, y, 88, 2, '#9f9278')
  }

  pixel(ctx, 104, 130, 112, 12, '#e2d7b7')
  pixel(ctx, 112, 142, 96, 4, '#cbd8d6')
  if (treeLit) {
    pixel(ctx, 96, 116, 128, 24, '#f4c54233')
    pixel(ctx, 108, 138, 104, 28, '#fff3b022')
  }

  for (const lx of [42,278]) {
    if (flicker) pixel(ctx, lx - 16, 92, 32, 34, '#f4c54222')
    pixel(ctx, lx - 2, 106, 4, 42, '#4c4a43')
    pixel(ctx, lx - 8, 102, 16, 5, '#685f50')
    pixel(ctx, lx - 6, 107, 12, 11, flicker ? '#ffe082' : '#d9b86a')
    pixel(ctx, lx - 3, 110, 6, 5, '#fff3b0')
  }

  pixel(ctx, 82, 83, 156, 3, '#5d4537')
  pixel(ctx, 82, 86, 156, 2, '#b69a78')
  for (let x = 88, i = 0; x < 238; x += 18) {
    pixel(ctx, x, 88, 5, 5, flicker && x % 36 === 16 ? '#ff595e' : '#ffd166')
  }

  const gifts = [
    [112, 152, '#b83b36', '#f2b5c4'],
    [136, 158, '#3d5c52', '#72efdd'],
    [184, 156, '#7c2d12', '#ffd166'],
  ]
  gifts.forEach(([x, y, box, ribbon]) => {
    pixel(ctx, x - 10, y - 7, 20, 15, box)
    pixel(ctx, x - 2, y - 7, 4, 15, ribbon)
    pixel(ctx, x - 10, y - 10, 20, 4, ribbon)
    pixel(ctx, x - 6, y - 13, 5, 4, ribbon)
    pixel(ctx, x + 2, y - 13, 5, 4, ribbon)
  })

  if (treeLit) {
    const flakes = [28, 52, 76, 104, 132, 158, 184, 210, 236, 268, 292]
    flakes.forEach((x, index) => {
      const y = 34 + ((index * 27 + (flicker ? 18 : 5)) % 92)
      pixel(ctx, x, y, 2, 2, index % 2 === 0 ? '#fff8dc' : '#d8f4ff')
    })
  }
}

function drawQuestTree(ctx, lit, flicker) {
  const x = 160
  const y = 108

  pixel(ctx, x - 42, y + 11, 84, 8, '#00000055')
  pixel(ctx, x - 14, y - 2, 28, 20, '#6b472e')

  pixel(ctx, x - 50, y - 10, 100, 22, '#23593d')
  pixel(ctx, x - 40, y - 28, 80, 22, '#2b6b49')
  pixel(ctx, x - 28, y - 46, 56, 22, '#357d56')
  pixel(ctx, x - 16, y - 62, 32, 18, '#429166')

  pixel(ctx, x - 44, y - 10, 20, 3, '#eef6f7')
  pixel(ctx, x + 24, y - 10, 18, 3, '#eef6f7')
  pixel(ctx, x - 24, y - 46, 14, 3, '#eef6f7')

  const mutedOrnaments = [
    [x - 31, y - 3, '#6f1d1d'], [x - 9, y + 5, '#8a6500'], [x + 19, y - 2, '#3c789a'],
    [x - 18, y - 20, '#7c4d1d'], [x + 10, y - 18, '#5f3145'], [x - 8, y - 38, '#315b72'],
  ]
  mutedOrnaments.forEach(([lx, ly, color]) => {
    pixel(ctx, lx - 4, ly - 4, 8, 8, lit ? color : `${color}88`)
    pixel(ctx, lx - 2, ly - 6, 4, 2, '#cbd5e1')
  })

  if (lit) {
    const starColor = '#fff3b0'
    pixel(ctx, x - 2, y - 74, 5, 28, starColor)
    pixel(ctx, x - 14, y - 62, 28, 5, starColor)
    pixel(ctx, x - 10, y - 70, 20, 20, starColor)
    pixel(ctx, x - 6, y - 66, 12, 12, '#ffd166')
  }
  
  if (lit) {
    pixel(ctx, x - 18, y - 82, 36, 36, '#f4c54222')
    pixel(ctx, x - 11, y - 86, 22, 2, '#fff3b0')
    pixel(ctx, x - 1, y - 96, 2, 40, '#fff3b0')

    const palette = flicker
      ? ['#ff595e', '#ffd166', '#f2b5c4', '#72efdd']
      : ['#ffd166', '#ff595e', '#72efdd', '#f2b5c4']
    const lights = [
      [x - 32, y - 2], [x - 12, y + 6], [x + 12, y + 5], [x + 31, y - 3],
      [x - 22, y - 20], [x + 2, y - 15], [x + 22, y - 21],
      [x - 12, y - 38], [x + 12, y - 36], [x, y - 53],
    ]
    lights.forEach(([lx, ly], i) => {
      pixel(ctx, lx - 3, ly - 3, 7, 7, palette[(i + (flicker ? 1 : 0)) % palette.length])
      pixel(ctx, lx - 1, ly - 1, 3, 3, '#ffffff')
    })
  } else {
    const lowLights = ['#5f6b63', '#70755e', '#6d5d55', '#4f6867']
    const lights = [[x - 32,y - 2],[x + 12,y + 5],[x - 22,y - 20],[x + 22,y - 21],[x -12,y -38],[x,y - 53]]
    lights.forEach(([lx, ly], i) => pixel(ctx, lx - 2, ly - 2, 4, 4, lowLights[i % lowLights.length]))
  }
}

export default function ChristmasTreeQuestMiniGame({ onGameCompleted }) {
  const canvasRef = useRef(null)
  const playerRef = useRef(START_SUSAN)
  const rafaelRef = useRef(START_RAFA)
  const targetRef = useRef(null)
  const collectedRef = useRef([])
  const completedRef = useRef(false)
  const dialogueActiveRef = useRef(false)

  const [status, setStatus] = useState('idle')
  const [mapIndex, setMapIndex] = useState(0)
  const [player, setPlayer] = useState(START_SUSAN)
  const [rafael, setRafael] = useState(START_RAFA)
  const [targetPos, setTargetPos] = useState(null)
  const [collectedIds, setCollectedIds] = useState([])
  const [paused, setPaused] = useState(false)
  const [continueReady, setContinueReady] = useState(false)
  const [itemPhrase, setItemPhrase] = useState('')
  const [itemDialogue, setItemDialogue] = useState('')
  const [dialogueQueue, setDialogueQueue] = useState([])
  const [dialogueIndex, setDialogueIndex] = useState(0)
  const [pickupOrder, setPickupOrder] = useState(0)
  const [facing, setFacing] = useState('up')
  const [walkingFrame, setWalkingFrame] = useState(0)
  const [treeLit, setTreeLit] = useState(false)
  const [nearTree, setNearTree] = useState(false)
  const [finalComplete, setFinalComplete] = useState(false)
  const [tick, setTick] = useState(0)

  const map = CHRISTMAS_TREE_QUEST_CONFIG.maps[mapIndex]
  const flicker = Math.floor(tick / 500) % 2 === 0
  const stageRequired = mapIndex === 0 ? 4 : map.required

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
    dialogueActiveRef.current = false
    placeCouple(START_SUSAN, START_RAFA)
    setTargetPos(null)
    setMapIndex(0)
    setCollectedIds([])
    setPaused(false)
    setContinueReady(false)
    setItemPhrase('')
    setDialogueQueue([])
    setDialogueIndex(0)
    setPickupOrder(0)
    setFacing('up')
    setWalkingFrame(0)
    setTreeLit(false)
    setNearTree(false)
    setFinalComplete(false)
    setStatus('playing')
  }

  function moveTo(target) {
    if (status !== 'playing' || paused || dialogueActiveRef.current || finalComplete) return
    const current = playerRef.current
    const dx = target.x - current.x
    const dy = target.y - current.y
    if (Math.hypot(dx, dy) < 0.1) return
    setFacing(getFacing(dx, dy))
    const nextTarget = {
      x: Math.max(8, Math.min(90, target.x)),
      y: Math.max(22, Math.min(mapIndex === 3 ? 88 : 92, target.y)),
    }
    targetRef.current = nextTarget
    setTargetPos(nextTarget)
  }

  function moveBy(dx, dy) {
    moveTo({ x: playerRef.current.x + dx, y: playerRef.current.y + dy })
  }

  function handlePointerDown(event) {
    if (status !== 'playing' || paused || dialogueActiveRef.current || finalComplete) return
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

    if (mapIndex === 0) {
      STAGE_CONTAINERS.forEach((container) => {
        drawContainer(ctx, container, flicker, collectedIds.includes(container.id))
      })
    } else if (mapIndex < 3) {
      map.items.forEach((item, index) => {
        if (collectedIds.includes(item.id)) return
        const px = (item.x / 100) * BOARD_WIDTH
        const py = (item.y / 100) * BOARD_HEIGHT
        if (mapIndex === 1) {
          drawOrnamentBall(ctx, px, py, index, flicker)
        } else if (mapIndex === 2) {
          drawStarPixel(ctx, px, py, flicker)
        }
      })
    }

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
      if (dialogueActiveRef.current) return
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
        y: Math.max(22, Math.min(92, currentRafa.y + deltaY)),
      }

      const coupleDx = nextRafa.x - next.x
      const coupleDy = nextRafa.y - next.y
      const coupleDistance = Math.hypot(coupleDx, coupleDy)
      if (coupleDistance > 7) {
        nextRafa = {
          x: Math.max(12, Math.min(96, nextRafa.x - (coupleDx / coupleDistance) * (coupleDistance - 7))),
          y: Math.max(22, Math.min(92, nextRafa.y - (coupleDy / coupleDistance) * (coupleDistance - 7))),
        }
      }

      playerRef.current = next
      rafaelRef.current = nextRafa
      setPlayer(next)
      setRafael(nextRafa)
      setWalkingFrame(Math.floor((next.x + next.y) / 5) % 2)

      if (mapIndex === 3) {
        setNearTree(Math.hypot(next.x - TREE_POS.x, next.y - TREE_POS.y) <= 18)
      } else if (mapIndex === 0) {
        if (dialogueActiveRef.current) return
        const nextPx = (next.x / 100) * BOARD_WIDTH
        const nextPy = (next.y / 100) * BOARD_HEIGHT
        STAGE_CONTAINERS.forEach((container) => {
          if (dialogueActiveRef.current || collectedRef.current.includes(container.id)) return
          if (Math.hypot(nextPx - container.x, nextPy - container.y) <= 5) {
            const nextCollected = [...collectedRef.current, container.id]
            const pickupOrderValue = nextCollected.length
            const queue = getPickupDialogue(0, pickupOrderValue, 4)
            collectedRef.current = nextCollected
            dialogueActiveRef.current = true
            setCollectedIds(nextCollected)
            setItemPhrase(container.phrase)
            setPickupOrder(pickupOrderValue)
            setDialogueQueue(queue)
            setDialogueIndex(0)
            setPaused(true)
            setContinueReady(false)
            targetRef.current = null
            setTargetPos(null)
          }
        })
      } else {
        if (dialogueActiveRef.current) return
        map.items.forEach((item) => {
          if (dialogueActiveRef.current || collectedRef.current.includes(item.id)) return
          if (Math.hypot(next.x - item.x, next.y - item.y) <= 3.5) {
            const nextCollected = [...collectedRef.current, item.id]
            const pickupOrderValue = nextCollected.length
            const queue = getPickupDialogue(mapIndex, pickupOrderValue, map.required)
            collectedRef.current = nextCollected
            dialogueActiveRef.current = true
            setCollectedIds(nextCollected)
            setItemPhrase(item.phrase || map.phrase)
            setPickupOrder(pickupOrderValue)
            setDialogueQueue(queue)
            setDialogueIndex(0)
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
    const timer = window.setTimeout(() => setContinueReady(true), 500)
    return () => window.clearTimeout(timer)
  }, [paused])

  function handleContinue() {
    if (!continueReady) return
    setPaused(false)
    setItemPhrase('')
    setItemDialogue('')

    if (collectedRef.current.length >= stageRequired && mapIndex < CHRISTMAS_TREE_QUEST_CONFIG.maps.length - 1) {
      collectedRef.current = []
      setCollectedIds([])
      setMapIndex((index) => index + 1)
      placeCouple(START_SUSAN, START_RAFA)
      setFacing('up')
    }
  }

  function handleDialogueAction() {
    if (!continueReady) return

    if (dialogueIndex < dialogueQueue.length - 1) {
      setDialogueIndex((index) => index + 1)
      return
    }

    if (pickupOrder < stageRequired) {
      dialogueActiveRef.current = false
      setPaused(false)
      setItemPhrase('')
      setDialogueQueue([])
      setDialogueIndex(0)
      setPickupOrder(0)
      return
    }

    dialogueActiveRef.current = false
    setPaused(false)
    setItemPhrase('')
    setDialogueQueue([])
    setDialogueIndex(0)
    setPickupOrder(0)

    if (mapIndex < CHRISTMAS_TREE_QUEST_CONFIG.maps.length - 1) {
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
    lights: mapIndex > 0 ? 4 : collectedIds.length,
    ornaments: mapIndex > 1 ? 3 : mapIndex === 1 ? collectedIds.length : 0,
    star: mapIndex > 2 ? 1 : 0,
  }

  function handleDPad(event, dx, dy) {
    event.preventDefault()
    moveBy(dx, dy)
  }

  const currentDialogue = dialogueQueue[dialogueIndex]
  const isLastDialogueTurn = dialogueIndex >= dialogueQueue.length - 1
  const dialogueActionLabel = !continueReady
    ? 'Cargando...'
    : !isLastDialogueTurn
      ? 'Siguiente'
      : pickupOrder < stageRequired
        ? 'Seguir buscando'
        : 'Ir a buscar lo demás'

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
          <span className="rounded-full border border-[#cfc4b4] bg-[#f4f1ea] px-2 py-1">💡 {inventory.lights}/4</span>
          <span className="rounded-full border border-[#cfc4b4] bg-[#f4f1ea] px-2 py-1">🔴 {inventory.ornaments}/3</span>
          <span className="rounded-full border border-[#cfc4b4] bg-[#f4f1ea] px-2 py-1">⭐ {inventory.star}/1</span>
        </div>
      </div>

      {status === 'playing' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#5d4e42]">
            <span>Mapa {mapIndex + 1}/4 · {mapIndex === 0 ? 'Luces' : map.name}</span>
            {mapIndex < 3 ? (
              <span>{collectedIds.length}/{stageRequired}</span>
            ) : (
              <span>{nearTree ? 'Árbol listo' : 'Acércate al árbol'}</span>
            )}
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[#eee8dd]">
            <div
              className="h-full rounded-full bg-[#b83b36] transition-[width] duration-300"
              style={{
                width: `${
                  ((mapIndex + (mapIndex < 3 ? collectedIds.length / stageRequired : nearTree ? 1 : 0)) / 4) * 100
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
            Empecemos a buscar todo miamorcito ♡.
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
          {currentDialogue && (
            <div className="rounded-xl border border-[#e49cb0] bg-[#f2b5c4]/30 px-3 py-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#b83b36]">
                  {currentDialogue.speaker}
                </p>
                <span className="text-[10px] font-bold text-[#6d5d50]">
                  {dialogueIndex + 1}/{dialogueQueue.length}
                </span>
              </div>
              <p className="mt-1 text-sm font-semibold leading-relaxed text-[#241c17]">
                “{currentDialogue.text}”
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={handleDialogueAction}
            disabled={!continueReady}
            className="w-full cursor-pointer rounded-xl bg-[#b83b36] px-4 py-2.5 text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60"
          >
            {dialogueActionLabel}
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
          <p className="text-xs text-[#5d4e42]">
            {mapIndex === 0
              ? 'Encuentra las 4 luces de navidad.'
              : mapIndex < 3
                ? `Caminen juntos para recoger ${map.itemName}.`
                : 'Lleguen juntos frente al árbol.'}
          </p>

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

function getPickupDialogue(mapIndex, pickupOrder, totalRequired) {
  if (mapIndex === 0) {
    if (pickupOrder === 1) {
      return [
        { speaker: 'Rafa', text: 'Wiiiiii! Esta fue nuestra primera luz.' },
        { speaker: 'Susan', text: 'Brilla un montón. Vamos buscar las demás.' },
      ]
    }
    if (pickupOrder === 2) {
      return [
        { speaker: 'Susan', text: 'Ya tenemos la segunda luz miau.' },
        { speaker: 'Rafa', text: 'Siu. Solo falta buscar en los lugares que quedan.' },
      ]
    }
    if (pickupOrder === 3) {
      return [
        { speaker: 'Rafa', text: 'Tres luces encontradas. Ya casi tenemos todas.' },
        { speaker: 'Susan', text: 'Todavía falta una, ¡sigamos con la búsqueda mi amorcito!' },
      ]
    }
    return [
      { speaker: 'Rafa', text: '¡Al fin tenemos todas las luces mi amooor <3!' },
      { speaker: 'Susan', text: 'SIu bonito. Vamos por lo demás.' },
    ]
  }

  if (mapIndex === 1) {
    if (pickupOrder === 1) {
      return [
        { speaker: 'Susan', text: 'Encontramos la primera esfera.' },
        { speaker: 'Rafa', text: 'Ya empezó a verse el árbol con más color.' },
      ]
    }
    if (pickupOrder === totalRequired) {
      return [
        { speaker: 'Rafa', text: '¡Ya tenemos todas las esferas!' },
        { speaker: 'Susan', text: 'Ahora nos falta encontrar la estrella.' },
      ]
    }
    return [
      { speaker: 'Rafa', text: 'Otra esfera segura.' },
      { speaker: 'Susan', text: 'Vamos por la siguiente, estamos muy cerca.' },
    ]
  }

  if (pickupOrder === totalRequired) {
    return [
      { speaker: 'Susan', text: '¡Encontramos la estrella!' },
      { speaker: 'Rafa', text: 'Es la última pieza. Vamos a encender el árbol juntos.' },
    ]
  }

  return [
    { speaker: 'Rafa', text: 'Buen trabajo, mi amor.' },
    { speaker: 'Susan', text: 'Sigamos buscando hasta terminar.' },
  ]
}

function drawOrnamentBall(ctx, x, y, index, flicker) {
  const px = Math.round(x)
  const py = Math.round(y)
  const palettes = [
    { base: '#b83b36', dark: '#6f1d1d', light: '#f2b5c4' },
    { base: '#d9a900', dark: '#8a6500', light: '#fff3b0' },
    { base: '#72b7d8', dark: '#3c789a', light: '#d8f4ff' },
  ]
  const palette = palettes[index % palettes.length]

  pixel(ctx, px - 8, py + 9, 16, 3, '#26342d55')
  pixel(ctx, px - 3, py - 16, 6, 3, '#cbd5e1')
  pixel(ctx, px - 2, py - 19, 4, 4, '#f4c542')
  pixel(ctx, px - 5, py - 13, 10, 3, palette.dark)

  pixel(ctx, px - 9, py - 9, 18, 14, palette.dark)
  pixel(ctx, px - 11, py - 5, 22, 8, palette.base)
  pixel(ctx, px - 7, py - 12, 14, 3, palette.base)
  pixel(ctx, px - 7, py + 5, 14, 4, palette.base)
  pixel(ctx, px - 4, py - 14, 8, 3, palette.base)

  pixel(ctx, px - 6, py - 9, 4, 5, palette.light)
  pixel(ctx, px - 4, py - 11, 3, 3, '#ffffff')
  pixel(ctx, px - 8, py - 3, 3, 7, palette.base)
  pixel(ctx, px + 5, py - 5, 3, 9, palette.dark)
  pixel(ctx, px + 2, py + 6, 5, 2, palette.light)

  if (flicker) {
    pixel(ctx, px - 10, py - 14, 3, 3, '#ffffff')
    pixel(ctx, px + 8, py + 1, 3, 3, '#fff3b0')
  }
}

function drawParkTree(ctx, x, baseY, scale, flicker) {
  const trunkW = 8 * scale
  pixel(ctx, x - trunkW / 2, baseY - 28 * scale, trunkW, 28 * scale, '#5d4537')
  pixel(ctx, x - trunkW / 2 - 3 * scale, baseY - 14 * scale, 7 * scale, 3 * scale, '#44382f')
  pixel(ctx, x + 2 * scale, baseY - 20 * scale, 8 * scale, 3 * scale, '#44382f')

  pixel(ctx, x - 22 * scale, baseY - 55 * scale, 44 * scale, 18 * scale, '#214f3a')
  pixel(ctx, x - 17 * scale, baseY - 68 * scale, 34 * scale, 18 * scale, '#2c6848')
  pixel(ctx, x - 10 * scale, baseY - 79 * scale, 20 * scale, 14 * scale, '#397b55')
  pixel(ctx, x - 26 * scale, baseY - 43 * scale, 52 * scale, 12 * scale, '#285f43')

  pixel(ctx, x - 16 * scale, baseY - 60 * scale, 5 * scale, 4 * scale, '#65a66f')
  pixel(ctx, x + 8 * scale, baseY - 48 * scale, 5 * scale, 4 * scale, '#79b77c')
  if (flicker) {
    pixel(ctx, x - 5 * scale, baseY - 70 * scale, 3 * scale, 3 * scale, '#ffd166')
    pixel(ctx, x + 15 * scale, baseY - 52 * scale, 3 * scale, 3, '#f2b5c4')
  }
}

function drawParkMap(ctx, flicker) {
  for (let y = 0; y < 180; y += 12) {
    const color = y < 54 ? (y < 18 ? '#151d31' : y < 36 ? '#1d2941' : '#263752') : y < 100 ? '#315a48' : '#4b7758'
    pixel(ctx, 0, y, 320, 12, color)
  }

  for (const [x, y] of [[18, 14], [44, 27], [71, 11], [97, 32], [124, 18], [202, 12], [233, 29], [278, 16], [305, 34]]) {
    pixel(ctx, x, y, 2, 2, flicker ? '#fff3b0' : '#d9e6ef')
  }

  pixel(ctx, 0, 86, 320, 7, '#6f8a70')
  pixel(ctx, 0, 93, 320, 87, '#3f6e50')

  pixel(ctx, 0, 74, 320, 10, '#1e3f35')
  pixel(ctx, 0, 81, 320, 4, '#355b46')
  for (let x = 0; x < 320; x += 14) {
    pixel(ctx, x, 68 + (x % 24), 8, 3, '#89a97a')
  }

  drawParkTree(ctx, 18, 91, 0.82, flicker)
  drawParkTree(ctx, 58, 82, 0.62, flicker)
  drawParkTree(ctx, 262, 88, 0.72, flicker)
  drawParkTree(ctx, 302, 96, 0.92, flicker)
  drawParkTree(ctx, 226, 72, 0.42, flicker)
  drawParkTree(ctx, 92, 70, 0.38, flicker)

  pixel(ctx, 112, 100, 96, 80, '#a89477')
  pixel(ctx, 118, 100, 84, 80, '#bdab87')
  pixel(ctx, 112, 100, 96, 4, '#e2d7b7')
  pixel(ctx, 118, 104, 84, 4, '#d0bd91')
  for (let y = 112; y < 176; y += 10) {
    pixel(ctx, 118, y, 84, 2, '#9f8d70')
  }

  for (let x = 102; x < 218; x += 16) {
    pixel(ctx, x, 166 + (x % 12), 8, 2, '#d8cba8')
  }

  const lanterns = [
    { x: 82, y: 112 },
    { x: 238, y: 112 },
  ]
  lanterns.forEach(({ x, y }) => {
    if (flicker) pixel(ctx, x - 12, y - 12, 24, 24, '#f4c54222')
    pixel(ctx, x - 2, y - 2, 4, 38, '#3f3a31')
    pixel(ctx, x - 7, y - 8, 14, 4, '#5b5142')
    pixel(ctx, x - 6, y - 4, 12, 10, flicker ? '#ffe082' : '#d8a94f')
    pixel(ctx, x - 3, y - 1, 6, 5, '#fff3b0')
  })

  pixel(ctx, 42, 142, 52, 5, '#6b472e')
  pixel(ctx, 46, 137, 44, 5, '#b78a54')
  pixel(ctx, 48, 147, 5, 12, '#4f3929')
  pixel(ctx, 87, 147, 5, 12, '#4f3929')
  pixel(ctx, 48, 152, 39, 3, '#8a6344')

  pixel(ctx, 72, 28, 176, 2, '#b78a54')
  pixel(ctx, 72, 30, 176, 2, '#5d4537')
  for (let x = 82; x < 248; x += 18) {
    const bulb = flicker && x % 36 === 10 ? '#ff595e' : (x % 36 === 10 ? '#72efdd' : '#ffe082')
    pixel(ctx, x, 32 + (x % 12 === 8 ? 3 : 0), 4, 4, bulb)
  }
  pixel(ctx, 72, 24, 5, 16, '#5d4537')
  pixel(ctx, 243, 24, 5, 16, '#5d4537')
}

function drawSunMiradorMap(ctx, flicker) {
  pixel(ctx, 0, 0, 320, 96, '#10172c')
  pixel(ctx, 0, 96, 224, 84, '#24334b')

  const stars = [
    [18, 18], [46, 32], [74, 14], [112, 24], [144, 12],
    [176, 31], [208, 16], [238, 27], [278, 13], [306, 36],
    [92, 48], [260, 50], [32, 58], [190, 54], [294, 62],
  ]
  stars.forEach(([x, y], index) => {
    pixel(ctx, x, y, flicker && index % 3 === 0 ? 3 : 2, flicker && index % 3 === 0 ? 3 : 2, '#fff8dc')
  })

  pixel(ctx, 0, 92, 320, 8, '#87918e')
  pixel(ctx, 0, 100, 320, 80, '#c8b995')
  for (let y = 108; y < 180; y += 14) pixel(ctx, 0, y, 320, 3, '#9f9278')
  for (let x = 8; x < 320; x += 32) pixel(ctx, x, 104, 3, 76, '#ded1ac')

  pixel(ctx, 14, 118, 292, 8, '#9a8165')
  pixel(ctx, 26, 126, 268, 10, '#b69a78')
  pixel(ctx, 38, 136, 244, 12, '#d1b98f')
  pixel(ctx, 50, 148, 220, 14, '#b49a73')

  pixel(ctx, 18, 94, 46, 14, '#4f5f50')
  pixel(ctx, 22, 82, 38, 18, '#466c4b')
  pixel(ctx, 256, 94, 46, 14, '#4f5f50')
  pixel(ctx, 260, 82, 38, 18, '#466c4b')
  for (const [gx, gy] of [[28,84],[44,88],[266,86],[282,82]]) {
    pixel(ctx, gx - 3, gy - 5, 6, 10, '#5e8b62')
    pixel(ctx, gx - 7, gy - 1, 5, 5, '#79a66d')
    pixel(ctx, gx + 3, gy - 2, 5, 6, '#79a66d')
  }

  for (const lx of [74,246]) {
    if (flicker) pixel(ctx, lx - 13, 58, 26, 28, '#f4c54222')
    pixel(ctx, lx - 2, 72, 4, 34, '#4c4a43')
    pixel(ctx, lx - 7, 68, 14, 5, '#685f50')
    pixel(ctx, lx - 5, 73, 10, 9, flicker ? '#ffe082' : '#d9b86a')
    pixel(ctx, lx - 3, 76, 4, 4, '#fff3b0')
  }

  const tx = 160
  const ty = 112
  pixel(ctx, tx - 7, ty + 4, 14, 18, '#5d4537')
  pixel(ctx, tx - 28, ty - 10, 56, 18, '#1f5138')
  pixel(ctx, tx - 22, ty - 26, 44, 18, '#286846')
  pixel(ctx, tx - 14, ty - 40, 28, 16, '#357d56')
  pixel(ctx, tx - 8, ty - 50, 16, 12, '#429166')

  pixel(ctx, tx - 20, ty - 4, 4,     4, '#72efdd')
  pixel(ctx, tx + 12, ty - 8, 4, 4, '#f2b5c4')
  pixel(ctx, tx - 4, ty - 20, 4, 4, '#ffd166')
  pixel(ctx, tx + 8, ty - 30, 4, 4, '#ff595e')
}

function drawStarPixel(ctx, px, py, flicker) {
  const cx = Math.round(px)
  const cy = Math.round(py)
  const color = flicker ? '#fff3b0' : '#f4c542'
  if (flicker) pixel(ctx, cx - 18, cy - 18, 36, 36, '#f4c54222')
  pixel(ctx, cx - 2, cy - 14, 5, 28, color)
  pixel(ctx, cx - 14, cy - 2, 28, 5, color)
  pixel(ctx, cx - 10, cy - 10, 20, 20, color)
  pixel(ctx, cx - 7, cy - 7, 14, 14, '#ffd166')
  pixel(ctx, cx - 3, cy - 3, 6, 6, '#fff8dc')
}
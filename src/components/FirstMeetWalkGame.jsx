import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  MessageCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { DAY12_SCENES } from '../config/day12Scenes'

const BOARD_WIDTH = 320
const BOARD_HEIGHT = 180
const STEP_SIZE = 8

function pixel(ctx, x, y, width, height, color) {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x), Math.round(y), width, height)
}

function drawScene(ctx, scene) {
  const palette = scene.pixelPalette
  ctx.imageSmoothingEnabled = false
  pixel(ctx, 0, 0, BOARD_WIDTH, BOARD_HEIGHT, palette.sky)
  pixel(ctx, 0, 48, BOARD_WIDTH, 26, palette.far)
  pixel(ctx, 0, 72, BOARD_WIDTH, 108, palette.ground)

  for (let y = 76; y < BOARD_HEIGHT; y += 12) {
    for (let x = (y % 24) / 2; x < BOARD_WIDTH; x += 16) {
      const shade = ((x * 3 + y * 5) % 4)
      pixel(ctx, x, y, 4, 3, shade === 0 ? palette.far : palette.accent)
    }
  }

  pixel(ctx, 0, 86, BOARD_WIDTH, 12, palette.path)
  pixel(ctx, 0, 88, BOARD_WIDTH, 2, '#ead8b2')

  if (scene.pixelStage === 'park') {
    pixel(ctx, 0, 0, BOARD_WIDTH, 126, '#cfe7f8')

    // Sun and small glints across the open sky.
    pixel(ctx, 214, 9, 25, 16, '#ffd83e')
    pixel(ctx, 219, 5, 15, 4, '#ffd83e')
    pixel(ctx, 219, 25, 15, 4, '#ffd83e')
    pixel(ctx, 209, 14, 5, 7, '#ffd83e')
    pixel(ctx, 239, 14, 5, 7, '#ffd83e')
    for (const [x, y] of [[172, 15], [188, 28], [250, 13], [270, 24], [202, 39], [288, 41]]) {
      pixel(ctx, x, y, 4, 4, '#f2c91f')
      pixel(ctx, x + 1, y - 3, 2, 2, '#f2c91f')
      pixel(ctx, x + 1, y + 5, 2, 2, '#f2c91f')
    }

    // Blue house with a stepped orange roof.
    pixel(ctx, 17, 47, 126, 79, '#f5f2e7')
    pixel(ctx, 23, 55, 113, 69, '#a8d1f5')
    pixel(ctx, 17, 47, 12, 9, '#f17b2d')
    pixel(ctx, 29, 39, 12, 8, '#f17b2d')
    pixel(ctx, 41, 31, 12, 8, '#f17b2d')
    pixel(ctx, 53, 24, 12, 7, '#f17b2d')
    pixel(ctx, 65, 20, 12, 4, '#f17b2d')
    pixel(ctx, 77, 24, 12, 7, '#f17b2d')
    pixel(ctx, 89, 31, 15, 8, '#f17b2d')
    pixel(ctx, 106, 39, 24, 8, '#f17b2d')
    pixel(ctx, 130, 47, 18, 8, '#f17b2d')
    pixel(ctx, 26, 61, 105, 3, '#d7eaff')

    // Gray building, ribbed front, and the entrance on the right.
    pixel(ctx, 145, 49, 165, 77, '#d4d4d0')
    pixel(ctx, 151, 56, 153, 66, '#b8b9b7')
    pixel(ctx, 145, 49, 165, 5, '#eeeeea')
    for (let x = 157; x < 251; x += 12) {
      pixel(ctx, x, 58, 3, 62, '#777b7b')
      pixel(ctx, x + 3, 58, 3, 62, '#e1e1dc')
    }
    pixel(ctx, 257, 74, 43, 52, '#ecece8')
    pixel(ctx, 263, 80, 31, 46, '#515b5e')
    pixel(ctx, 263, 80, 31, 5, '#aeb8b6')
    pixel(ctx, 251, 69, 7, 57, '#888c8a')

    // Concrete strip and bright grass in the foreground.
    pixel(ctx, 0, 126, BOARD_WIDTH, 17, '#b8b8b2')
    pixel(ctx, 0, 126, BOARD_WIDTH, 3, '#eeeeea')
    pixel(ctx, 0, 143, BOARD_WIDTH, 37, '#4b9b68')
    for (let x = 4; x < BOARD_WIDTH; x += 13) {
      pixel(ctx, x, 149 + (x % 3), 5, 2, '#77bd79')
      pixel(ctx, x + 6, 164 - (x % 4), 4, 2, '#347f58')
    }

    // Gray park bench beside the waiting spot on the right.
    pixel(ctx, 217, 148, 51, 5, '#777b7b')
    pixel(ctx, 221, 144, 43, 4, '#b8bdbd')
    pixel(ctx, 222, 153, 4, 11, '#555b5d')
    pixel(ctx, 259, 153, 4, 11, '#555b5d')
    pixel(ctx, 214, 147, 4, 12, '#555b5d')
    pixel(ctx, 267, 147, 4, 12, '#555b5d')
  }

  if (scene.pixelStage === 'bridge') {
    pixel(ctx, 0, 0, BOARD_WIDTH, BOARD_HEIGHT, '#17243e')
    pixel(ctx, 0, 112, BOARD_WIDTH, 68, '#29394a')
    pixel(ctx, 0, 116, BOARD_WIDTH, 2, '#34445a')

    for (const [x, y] of [[22, 20], [48, 38], [91, 13], [126, 28], [174, 12], [213, 37], [260, 18], [293, 32]]) {
      pixel(ctx, x, y, 3, 3, '#fff0bd')
      pixel(ctx, x - 2, y + 1, 7, 1, '#f5d994')
      pixel(ctx, x + 1, y - 2, 1, 7, '#f5d994')
    }
    pixel(ctx, 269, 17, 15, 15, '#f5d994')
    pixel(ctx, 275, 13, 12, 14, '#17243e')

    // Broad upper towers with an open gate toward the bridge and open air below.
    pixel(ctx, 0, 54, 76, 46, '#707e90')
    pixel(ctx, 0, 59, 68, 35, '#8995a1')
    pixel(ctx, 0, 57, 76, 4, '#c0b9a5')
    pixel(ctx, 0, 92, 76, 7, '#a4a8a8')
    pixel(ctx, 51, 68, 25, 31, '#17243e')
    pixel(ctx, 54, 64, 19, 5, '#17243e')
    for (let y = 64; y < 91; y += 12) pixel(ctx, 4, y, 44, 2, '#a8afb4')
    for (const x of [5, 23, 41, 59]) pixel(ctx, x, 43, 11, 13, '#89919a')
    pixel(ctx, 4, 41, 72, 4, '#c0b9a5')
    for (const x of [6, 18, 59, 70]) {
      pixel(ctx, x, 99, 8, 56, '#7b8795')
      pixel(ctx, x + 2, 101, 3, 52, '#a3aab0')
    }
    pixel(ctx, 2, 153, 78, 5, '#697687')

    pixel(ctx, 244, 54, 76, 46, '#707e90')
    pixel(ctx, 252, 59, 68, 35, '#8995a1')
    pixel(ctx, 244, 57, 76, 4, '#c0b9a5')
    pixel(ctx, 244, 92, 76, 7, '#a4a8a8')
    pixel(ctx, 244, 68, 25, 31, '#17243e')
    pixel(ctx, 247, 64, 19, 5, '#17243e')
    for (let y = 64; y < 91; y += 12) pixel(ctx, 270, y, 44, 2, '#a8afb4')
    for (const x of [251, 269, 287, 305]) pixel(ctx, x, 43, 11, 13, '#89919a')
    pixel(ctx, 244, 41, 72, 4, '#c0b9a5')
    for (const x of [248, 260, 301, 313]) {
      pixel(ctx, x, 99, 8, 56, '#7b8795')
      pixel(ctx, x + 2, 101, 3, 52, '#a3aab0')
    }
    pixel(ctx, 242, 153, 78, 5, '#697687')

    // Ropes rise at the towers and sag toward the middle of the crossing.
    for (let x = 62; x < 258; x += 4) {
      const progress = (x - 62) / 196
      const sag = Math.sin(progress * Math.PI)
      const ropeY = Math.round(69 + sag * 18)
      pixel(ctx, x, ropeY, 5, 3, '#c5a778')
    }
    for (let x = 70; x <= 250; x += 12) {
      const progress = (x - 62) / 196
      const sag = Math.sin(progress * Math.PI)
      const ropeY = Math.round(71 + sag * 17)
      const deckY = Math.round(101 + sag * 7)
      pixel(ctx, x, ropeY + 2, 2, deckY - ropeY, '#a88d69')
    }

    // The deck itself dips visibly in the center and is made of separate planks.
    for (let x = 65; x < 256; x += 7) {
      const progress = (x - 65) / 191
      const deckY = Math.round(101 + Math.sin(progress * Math.PI) * 7)
      pixel(ctx, x, deckY, 8, 4, '#70543e')
      pixel(ctx, x, deckY + 4, 8, 8, '#9a7652')
      pixel(ctx, x + 1, deckY + 4, 6, 2, '#c5a778')
      pixel(ctx, x + 6, deckY + 5, 1, 6, '#674d39')
    }

    // Pale-gray bench on Rafa's right-hand tower platform.
    pixel(ctx, 270, 99, 43, 5, '#c9cecf')
    pixel(ctx, 273, 95, 37, 4, '#eef0ed')
    pixel(ctx, 274, 104, 4, 9, '#aeb5b6')
    pixel(ctx, 305, 104, 4, 9, '#aeb5b6')
    pixel(ctx, 267, 98, 4, 10, '#aeb5b6')
    pixel(ctx, 312, 98, 4, 10, '#aeb5b6')
  }

  if (scene.pixelStage === 'makis') {
    pixel(ctx, 0, 0, BOARD_WIDTH, 132, '#d7d9d8')
    pixel(ctx, 0, 22, BOARD_WIDTH, 105, '#9a9f9e')
    pixel(ctx, 0, 28, 144, 93, '#858b8a')
    pixel(ctx, 0, 28, BOARD_WIDTH, 5, '#c5c8c6')
    pixel(ctx, 145, 28, 165, 6, '#777d7c')

    // Closed storefront and large dark security grates.
    pixel(ctx, 20, 42, 119, 78, '#777e7d')
    pixel(ctx, 24, 46, 111, 69, '#aeb2af')
    pixel(ctx, 20, 42, 119, 5, '#d0d2cf')
    for (let x = 31; x < 137; x += 15) {
      pixel(ctx, x, 47, 4, 66, '#171b1b')
      pixel(ctx, x + 5, 47, 2, 66, '#555b59')
    }
    pixel(ctx, 20, 73, 119, 4, '#171b1b')
    pixel(ctx, 20, 111, 119, 5, '#171b1b')

    // Sign and shutter on the right side of the gray facade.
    pixel(ctx, 151, 37, 151, 43, '#7b2628')
    pixel(ctx, 157, 42, 139, 34, '#b83b36')
    pixel(ctx, 157, 42, 139, 3, '#d8685b')
    ctx.fillStyle = '#fff2e8'
    ctx.font = 'bold 22px monospace'
    ctx.textAlign = 'center'
    ctx.fillText('MAKIS', 226, 66)
    pixel(ctx, 174, 82, 101, 38, '#171b1b')
    pixel(ctx, 179, 87, 91, 29, '#777d7c')
    for (let y = 90; y < 115; y += 7) pixel(ctx, 180, y, 89, 2, '#303635')
    pixel(ctx, 170, 78, 109, 5, '#d0d2cf')
    ctx.fillStyle = '#222727'
    ctx.font = 'bold 8px monospace'
    ctx.fillText('CERRADO', 223, 104)

    // Light sidewalk with a separate gray street below it.
    pixel(ctx, 0, 127, BOARD_WIDTH, 24, '#eeeeeb')
    pixel(ctx, 0, 127, BOARD_WIDTH, 4, '#fafaf7')
    for (let x = 20; x < BOARD_WIDTH; x += 42) pixel(ctx, x, 132, 1, 18, '#dfe1df')
    pixel(ctx, 0, 149, BOARD_WIDTH, 4, '#b8bcbb')
    pixel(ctx, 0, 153, BOARD_WIDTH, 27, '#85898a')
    pixel(ctx, 0, 153, BOARD_WIDTH, 2, '#aeb1b0')
    for (let x = 18; x < BOARD_WIDTH; x += 72) pixel(ctx, x, 166, 27, 2, '#c6c8c6')

    // A fuller shrub at the left edge, beside the security grate.
    pixel(ctx, 8, 119, 53, 12, '#477d4d')
    pixel(ctx, 13, 114, 43, 11, '#6d9d5f')
    pixel(ctx, 20, 109, 31, 10, '#81aa68')
    pixel(ctx, 28, 106, 19, 8, '#75a762')
    pixel(ctx, 4, 123, 12, 8, '#3e7048')
    pixel(ctx, 54, 118, 13, 11, '#4b8051')
    pixel(ctx, 14, 131, 43, 3, '#725543')

    // Small plants along the wall and beside the shutter.
    for (const [x, y] of [[147, 125], [283, 125], [300, 127]]) {
      pixel(ctx, x + 4, y + 5, 3, 10, '#547052')
      pixel(ctx, x, y + 3, 6, 4, '#4d8056')
      pixel(ctx, x + 5, y, 6, 5, '#6c9a61')
      pixel(ctx, x + 9, y + 4, 5, 4, '#3f714c')
      pixel(ctx, x + 1, y + 12, 13, 3, '#8a6554')
    }
  }

  if (scene.pixelStage === 'pizzeria') {
    pixel(ctx, 0, 0, BOARD_WIDTH, BOARD_HEIGHT, '#e5e5e3')
    pixel(ctx, 8, 8, 304, 5, '#292b2b')
    pixel(ctx, 8, 8, 5, 164, '#292b2b')
    pixel(ctx, 307, 8, 5, 164, '#292b2b')
    pixel(ctx, 8, 167, 304, 5, '#292b2b')

    // Long service counter across the back wall.
    pixel(ctx, 20, 45, 280, 9, '#cbbba5')
    pixel(ctx, 15, 54, 290, 5, '#b9a78f')
    pixel(ctx, 20, 59, 280, 3, '#8e8172')

    // Dark oval-style pizza sign, built from chunky pixel steps.
    pixel(ctx, 79, 20, 162, 5, '#271515')
    pixel(ctx, 63, 25, 194, 7, '#271515')
    pixel(ctx, 55, 32, 210, 26, '#271515')
    pixel(ctx, 63, 58, 194, 7, '#271515')
    pixel(ctx, 79, 65, 162, 5, '#271515')
    pixel(ctx, 72, 29, 176, 31, '#681e20')
    ctx.fillStyle = '#f2eee7'
    ctx.font = 'bold 24px monospace'
    ctx.textAlign = 'center'
    ctx.fillText('PIZZA', 160, 53)

    // A short divider leads from the counter toward the seating area.
    pixel(ctx, 126, 62, 18, 7, '#d1bda5')
    pixel(ctx, 131, 69, 9, 65, '#d1bda5')
    pixel(ctx, 134, 73, 3, 57, '#e2d4c2')

    // Warm tiled backsplash behind the dining area.
    pixel(ctx, 18, 67, 284, 32, '#d0d0cc')
    for (let x = 20; x < 300; x += 20) {
      pixel(ctx, x, 68, 1, 30, '#b7bab8')
    }
    for (let y = 77; y < 99; y += 10) pixel(ctx, 18, y, 284, 1, '#b7bab8')
    pixel(ctx, 18, 98, 284, 4, '#a78c69')

    // Brick oven with a glowing fire and a pizza inside.
    pixel(ctx, 18, 78, 64, 35, '#7b4034')
    pixel(ctx, 24, 72, 52, 9, '#a9533c')
    pixel(ctx, 29, 68, 42, 7, '#bd6948')
    pixel(ctx, 35, 83, 31, 29, '#342a28')
    pixel(ctx, 40, 88, 21, 21, '#d97835')
    pixel(ctx, 44, 91, 13, 13, '#efbc4c')
    pixel(ctx, 47, 94, 7, 7, '#b83b36')
    pixel(ctx, 39, 109, 24, 4, '#d0a16b')
    pixel(ctx, 22, 86, 4, 5, '#d58a55')
    pixel(ctx, 71, 86, 4, 5, '#d58a55')

    // Chalkboard menu and narrow shelf with jars and herbs.
    pixel(ctx, 205, 72, 88, 30, '#453f38')
    pixel(ctx, 209, 76, 80, 22, '#34453e')
    ctx.fillStyle = '#f0e5c7'
    ctx.font = 'bold 8px monospace'
    ctx.textAlign = 'center'
    ctx.fillText('MENU', 249, 85)
    pixel(ctx, 219, 89, 15, 2, '#cbbba5')
    pixel(ctx, 240, 89, 18, 2, '#cbbba5')
    pixel(ctx, 264, 89, 14, 2, '#cbbba5')
    pixel(ctx, 199, 105, 101, 4, '#795941')
    for (const [x, color] of [[207, '#bd6948'], [224, '#d5a900'], [243, '#6d9d5f'], [262, '#b83b36'], [281, '#e7d4a9']]) {
      pixel(ctx, x, 96, 9, 8, color)
      pixel(ctx, x + 2, 94, 5, 3, '#e5e0d4')
      pixel(ctx, x + 3, 99, 2, 3, '#f2eee7')
    }

    // Hanging ladle and a small wall clock.
    pixel(ctx, 96, 69, 3, 22, '#555b59')
    pixel(ctx, 93, 88, 9, 7, '#aeb2af')
    pixel(ctx, 94, 90, 7, 3, '#d9dcda')
    pixel(ctx, 286, 19, 17, 17, '#592022')
    pixel(ctx, 289, 22, 11, 11, '#f2eee7')
    pixel(ctx, 294, 24, 1, 5, '#292b2b')
    pixel(ctx, 294, 28, 4, 1, '#292b2b')

    // Two chairs and a small table with a shared pizza.
    pixel(ctx, 142, 133, 16, 5, '#592022')
    pixel(ctx, 145, 125, 4, 10, '#592022')
    pixel(ctx, 166, 133, 16, 5, '#592022')
    pixel(ctx, 169, 125, 4, 10, '#592022')
    pixel(ctx, 143, 115, 43, 7, '#592022')
    pixel(ctx, 148, 112, 33, 4, '#a78c69')
    pixel(ctx, 147, 122, 4, 20, '#674d39')
    pixel(ctx, 178, 122, 4, 20, '#674d39')
    pixel(ctx, 151, 103, 28, 8, '#d5a900')
    pixel(ctx, 155, 101, 20, 3, '#f2cf38')
    pixel(ctx, 157, 105, 16, 4, '#b83b36')
    pixel(ctx, 160, 104, 4, 3, '#f5d994')
    pixel(ctx, 154, 107, 3, 2, '#f5d994')
    pixel(ctx, 169, 107, 3, 2, '#f5d994')
  }

  if (scene.pixelStage === 'street') {
    pixel(ctx, 0, 0, BOARD_WIDTH, BOARD_HEIGHT, '#dfe1df')

    // House facade and dark outer frame.
    pixel(ctx, 12, 9, 254, 119, '#292b2b')
    pixel(ctx, 17, 14, 244, 109, '#a8472e')
    pixel(ctx, 21, 21, 237, 7, '#813b2d')
    pixel(ctx, 18, 29, 241, 88, '#b75235')
    for (let y = 35; y < 116; y += 14) {
      pixel(ctx, 18, y, 241, 2, '#d17a53')
      const offset = y % 28 === 7 ? 8 : 24
      for (let x = offset; x < 259; x += 38) pixel(ctx, x, y - 5, 2, 7, '#8e3f2e')
    }
    pixel(ctx, 17, 118, 244, 5, '#713a30')

    // Front window at the left, with dark bars.
    pixel(ctx, 28, 35, 72, 43, '#252929')
    pixel(ctx, 32, 39, 64, 35, '#aeb8b7')
    pixel(ctx, 32, 39, 64, 4, '#f0f0ed')
    pixel(ctx, 32, 70, 64, 4, '#777e7d')
    for (let x = 39; x < 97; x += 14) pixel(ctx, x, 40, 4, 33, '#252929')
    pixel(ctx, 33, 52, 62, 4, '#252929')

    // Simple front door in the middle of the house.
    pixel(ctx, 124, 51, 55, 66, '#292b2b')
    pixel(ctx, 129, 55, 45, 62, '#7b7771')
    pixel(ctx, 134, 60, 34, 52, '#b9b5ae')
    pixel(ctx, 140, 66, 3, 5, '#81754f')
    pixel(ctx, 124, 49, 55, 5, '#393c3b')
    pixel(ctx, 118, 116, 68, 5, '#888c89')

    // Pale sidewalk and one continuous asphalt street across the foreground.
    pixel(ctx, 0, 124, BOARD_WIDTH, 21, '#d8d9d7')
    pixel(ctx, 0, 124, BOARD_WIDTH, 3, '#f1f1ee')
    for (let x = 18; x < BOARD_WIDTH; x += 39) pixel(ctx, x, 128, 1, 15, '#c5c8c6')
    pixel(ctx, 0, 144, BOARD_WIDTH, 4, '#7b7f7e')
    pixel(ctx, 0, 148, BOARD_WIDTH, 32, '#626666')
    pixel(ctx, 0, 148, BOARD_WIDTH, 2, '#8b8f8e')
    for (let x = 12; x < BOARD_WIDTH; x += 68) pixel(ctx, x, 162, 34, 3, '#f0c431')

    // The side street runs up the right edge and meets the main road at the corner.
    pixel(ctx, 264, 0, 8, 148, '#d8d9d7')
    pixel(ctx, 266, 0, 3, 148, '#f1f1ee')
    pixel(ctx, 272, 0, 48, 148, '#626666')
    pixel(ctx, 272, 0, 3, 148, '#8b8f8e')
    for (let y = 15; y < 138; y += 31) pixel(ctx, 292, y, 3, 17, '#f0c431')
  }

  pixel(ctx, 0, 174, BOARD_WIDTH, 6, '#00000018')
}

function drawCharacter(ctx, x, y, facing, frame, isWaiting, isSeated = false) {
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
  if (isSeated) {
    pixel(ctx, px - 5, py - 1, 10, 4, pants)
    pixel(ctx, px - 7, py + 2, 6, 3, pants)
    pixel(ctx, px + 1, py + 2, 6, 3, pants)
    if (!isWaiting) pixel(ctx, px - 3, py, 2, 2, '#d3effa')
    pixel(ctx, px - 7, py + 4, 5, 2, '#efe2cd')
    pixel(ctx, px + 2, py + 4, 5, 2, '#efe2cd')
  } else {
    pixel(ctx, px - 5, py - 1 - bob, 4, 6 + bob, pants)
    pixel(ctx, px + 1, py - 1 + bob, 4, 6 - bob, pants)
    if (!isWaiting) pixel(ctx, px - 3, py + bob, 2, 3, '#d3effa')
    pixel(ctx, px - 5, py + 4, 4, 2, '#efe2cd')
    pixel(ctx, px + 1, py + 4, 4, 2, '#efe2cd')
  }
  if (!isWaiting) pixel(ctx, px + (facing === 'left' ? -6 : 3), py - 7, 3, 3, '#f2b5c4')
  ctx.font = 'bold 7px monospace'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fff9f2'
  ctx.fillText(isWaiting ? 'RAFA' : 'SUSAN', px, py - 22 - bob)
}

function getFacing(dx, dy) {
  if (Math.abs(dx) >= Math.abs(dy)) return dx < 0 ? 'left' : 'right'
  return dy < 0 ? 'up' : 'down'
}

export default function FirstMeetWalkGame() {
  const [sceneIdx, setSceneIdx] = useState(0)
  const scene = DAY12_SCENES[sceneIdx]
  const [herPos, setHerPos] = useState(scene.startHerPos)
  const [myPos, setMyPos] = useState(scene.myPos)
  const [targetPos, setTargetPos] = useState(null)
  const [facing, setFacing] = useState(() => getFacing(scene.myPos.x - scene.startHerPos.x, scene.myPos.y - scene.startHerPos.y))
  const [hasMet, setHasMet] = useState(false)
  const [dialogueIdx, setDialogueIdx] = useState(0)
  const [sceneDone, setSceneDone] = useState(false)
  const [finishedAll, setFinishedAll] = useState(false)
  const canvasRef = useRef(null)
  const herPosRef = useRef(herPos)
  const myPosRef = useRef(myPos)

  useEffect(() => {
    herPosRef.current = herPos
  }, [herPos])

  useEffect(() => {
    myPosRef.current = myPos
  }, [myPos])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!ctx) return

    drawScene(ctx, scene)
    const myX = (myPos.x / 100) * BOARD_WIDTH
    const myY = (myPos.y / 100) * BOARD_HEIGHT
    const herX = (herPos.x / 100) * BOARD_WIDTH
    const herY = (herPos.y / 100) * BOARD_HEIGHT
    const walkingFrame = Math.floor((herPos.x + herPos.y) / 5) % 2
    const characters = [
      { x: myX, y: myY, facing: getFacing(herX - myX, herY - myY), waiting: true },
      { x: herX, y: herY, facing, waiting: false },
    ].sort((a, b) => a.y - b.y)

    characters.forEach((character) => {
      drawCharacter(
        ctx,
        character.x,
        character.y,
        character.facing,
        character.waiting ? 0 : walkingFrame,
        character.waiting,
        hasMet && scene.pixelStage === 'pizzeria'
      )
    })
  }, [scene, herPos, myPos, facing, hasMet])

  useEffect(() => {
    if (!targetPos || hasMet || sceneDone || finishedAll) return undefined

    let frameId
    let lastTime = 0
    const walk = (time) => {
      const previous = herPosRef.current
      const dx = targetPos.x - previous.x
      const dy = targetPos.y - previous.y
      const distance = Math.hypot(dx, dy)
      const distanceToMeeting = scene.walkTogether
        ? Math.hypot(scene.arrivalPos.x - previous.x, scene.arrivalPos.y - previous.y)
        : Math.hypot(scene.myPos.x - previous.x, scene.myPos.y - previous.y)
      const elapsed = lastTime ? Math.min(time - lastTime, 32) : 16
      lastTime = time

      if (distanceToMeeting <= scene.meetRadius) {
        if (scene.pixelStage === 'pizzeria') setFacing('left')
        setHasMet(true)
        setTargetPos(null)
        return
      }

      if (distance <= 0.6) {
        setTargetPos(null)
        return
      }

      const step = Math.min(distance, elapsed * 0.035)
      const next = {
        x: previous.x + (dx / distance) * step,
        y: previous.y + (dy / distance) * step,
      }
      if (scene.walkTogether) {
        const currentRafa = myPosRef.current
        const movedRafa = {
          x: currentRafa.x + (next.x - previous.x),
          y: currentRafa.y + (next.y - previous.y),
        }
        myPosRef.current = movedRafa
        setMyPos(movedRafa)
      }
      herPosRef.current = next
      setHerPos(next)
      frameId = window.requestAnimationFrame(walk)
    }

    frameId = window.requestAnimationFrame(walk)
    return () => window.cancelAnimationFrame(frameId)
  }, [targetPos, hasMet, scene.arrivalPos?.x, scene.arrivalPos?.y, scene.meetRadius, scene.myPos.x, scene.myPos.y, scene.pixelStage, scene.walkTogether, sceneDone, finishedAll])

  function walkTo(x, y) {
    if (hasMet || sceneDone || finishedAll) return
    const current = herPosRef.current
    if (scene.walkTogether) {
      const destination = scene.arrivalPos
      if (Math.hypot(destination.x - current.x, destination.y - current.y) <= scene.meetRadius) {
        setHasMet(true)
        return
      }
      const dx = x - current.x
      const dy = y - current.y
      const distance = Math.hypot(dx, dy)
      if (distance < 0.1) return

      const step = Math.min(STEP_SIZE, distance)
      const next = {
        x: Math.max(5, Math.min(95, current.x + (dx / distance) * step)),
        y: Math.max(14, Math.min(86, current.y + (dy / distance) * step)),
      }
      const remainingToArrival = Math.hypot(destination.x - next.x, destination.y - next.y)
      const target = remainingToArrival <= STEP_SIZE ? destination : next
      setFacing(getFacing(dx, dy))
      setTargetPos(target)
      return
    }
    const dx = x - current.x
    const dy = y - current.y
    if (Math.hypot(dx, dy) < 0.1) return
    setFacing(getFacing(dx, dy))
    setTargetPos({
      x: Math.max(10, Math.min(90, x)),
      y: Math.max(14, Math.min(86, y)),
    })
  }

  function handleBoardTap(event) {
    event.preventDefault()
    const rect = event.currentTarget.getBoundingClientRect()
    walkTo(
      ((event.clientX - rect.left) / rect.width) * 100,
      ((event.clientY - rect.top) / rect.height) * 100
    )
  }

  function moveCharacter(dx, dy) {
    const current = herPosRef.current
    walkTo(current.x + dx, current.y + dy)
  }

  function handleAdvanceDialogue() {
    if (dialogueIdx < scene.dialogues.length - 1) {
      setDialogueIdx((index) => index + 1)
    } else {
      setSceneDone(true)
    }
  }

  function handleNextScene() {
    if (sceneIdx < DAY12_SCENES.length - 1) {
      const nextIndex = sceneIdx + 1
      const nextScene = DAY12_SCENES[nextIndex]
      herPosRef.current = nextScene.startHerPos
      myPosRef.current = nextScene.myPos
      setHerPos(nextScene.startHerPos)
      setMyPos(nextScene.myPos)
      setTargetPos(null)
      setFacing(getFacing(nextScene.myPos.x - nextScene.startHerPos.x, nextScene.myPos.y - nextScene.startHerPos.y))
      setHasMet(false)
      setDialogueIdx(0)
      setSceneDone(false)
      setSceneIdx(nextIndex)
    } else {
      setFinishedAll(true)
    }
  }

  function handleRestartAll() {
    const firstScene = DAY12_SCENES[0]
    herPosRef.current = firstScene.startHerPos
    myPosRef.current = firstScene.myPos
    setHerPos(firstScene.startHerPos)
    setMyPos(firstScene.myPos)
    setTargetPos(null)
    setFacing(getFacing(firstScene.myPos.x - firstScene.startHerPos.x, firstScene.myPos.y - firstScene.startHerPos.y))
    setHasMet(false)
    setDialogueIdx(0)
    setSceneDone(false)
    setSceneIdx(0)
    setFinishedAll(false)
  }

  if (finishedAll) {
    return (
      <div className="space-y-3 rounded-2xl border-2 border-[#cfc4b4] bg-white p-4 select-none">
        <div className="space-y-1.5 rounded-2xl border border-[#e49cb0] bg-[#f2b5c4]/35 p-4">
          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#b83b36]">
            <Sparkles className="h-4 w-4" />
            ¡Nuestra primera cita!
          </div>
          <p className="text-sm font-black leading-relaxed text-[#241c17]">
            Fue la primera vez que salimos juntos y fue increíble, te amo mi amor ♡!!.
          </p>
          <p className="text-xs text-[#5d4e42]">Rafa se fue sonriendo, feliz por esta primera cita juntos.</p>
        </div>
        <button
          type="button"
          onClick={handleRestartAll}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#3d5c52] px-4 py-3 text-sm font-bold text-[#f4f1ea]"
        >
          <RotateCcw className="h-4 w-4" />
          Jugar la historia otra vez
        </button>
      </div>
    )
  }

  const currentLine = scene.dialogues[dialogueIdx]

  return (
    <div
      onContextMenu={(event) => event.preventDefault()}
      className="space-y-3 rounded-2xl border-2 border-[#cfc4b4] bg-white p-3 sm:p-4 select-none [-webkit-touch-callout:none]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#b83b36]">
            Mini aventura
          </p>
          <h3 className="text-sm font-black text-[#241c17] sm:text-base">{scene.place}</h3>
        </div>
        <span className="shrink-0 rounded-full border border-[#cfc4b4] bg-[#f4f1ea] px-2.5 py-1 text-xs font-black text-[#241c17]">
          Escena {scene.id}/{DAY12_SCENES.length}
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border-2 border-[#cfc4b4] bg-[#dce7d5]">
        <canvas
          ref={canvasRef}
          width={BOARD_WIDTH}
          height={BOARD_HEIGHT}
          aria-label={`${scene.place}. Toca el escenario para caminar.`}
          onPointerDown={handleBoardTap}
          onKeyDown={(event) => {
            const directions = {
              ArrowUp: [0, -STEP_SIZE],
              ArrowDown: [0, STEP_SIZE],
              ArrowLeft: [-STEP_SIZE, 0],
              ArrowRight: [STEP_SIZE, 0],
            }
            const direction = directions[event.key]
            if (direction) {
              event.preventDefault()
              moveCharacter(...direction)
            }
          }}
          role="button"
          tabIndex={0}
          className="block h-auto w-full cursor-crosshair [image-rendering:pixelated]"
          style={{ aspectRatio: '16 / 9', touchAction: 'none' }}
        />
      </div>

      {!hasMet && !sceneDone && (
        <div className="space-y-2">
          <p className="text-center text-xs font-medium text-[#5d4e42]">{scene.promptHint} Toca el mapa o usa las flechas.</p>
          <div className="grid grid-cols-3 grid-rows-2 place-items-center gap-1.5" aria-label="Controles de movimiento">
            <span />
            <button
              type="button"
              aria-label="Caminar arriba"
              onClick={() => moveCharacter(0, -STEP_SIZE)}
              className="flex h-12 w-14 cursor-pointer items-center justify-center rounded-xl border border-[#cfc4b4] bg-[#ebe6dc] text-[#241c17] active:bg-[#dcd4c5]"
            ><ArrowUp className="h-5 w-5" /></button>
            <span />
            <button
              type="button"
              aria-label="Caminar a la izquierda"
              onClick={() => moveCharacter(-STEP_SIZE, 0)}
              className="flex h-12 w-14 cursor-pointer items-center justify-center rounded-xl border border-[#cfc4b4] bg-[#ebe6dc] text-[#241c17] active:bg-[#dcd4c5]"
            ><ArrowLeft className="h-5 w-5" /></button>
            <button
              type="button"
              aria-label="Caminar abajo"
              onClick={() => moveCharacter(0, STEP_SIZE)}
              className="flex h-12 w-14 cursor-pointer items-center justify-center rounded-xl border border-[#cfc4b4] bg-[#ebe6dc] text-[#241c17] active:bg-[#dcd4c5]"
            ><ArrowDown className="h-5 w-5" /></button>
            <button
              type="button"
              aria-label="Caminar a la derecha"
              onClick={() => moveCharacter(STEP_SIZE, 0)}
              className="flex h-12 w-14 cursor-pointer items-center justify-center rounded-xl border border-[#cfc4b4] bg-[#ebe6dc] text-[#241c17] active:bg-[#dcd4c5]"
            ><ArrowRight className="h-5 w-5" /></button>
          </div>
        </div>
      )}

      {hasMet && !sceneDone && currentLine && (
        <div className="space-y-2.5 rounded-xl border border-[#cfc4b4] bg-[#f4f1ea] p-3.5">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#b83b36]">
            <span className="inline-flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5" />{currentLine.speaker}</span>
            <span className="text-[#6d5d50]">{dialogueIdx + 1}/{scene.dialogues.length}</span>
          </div>
          <p className="text-sm font-semibold leading-relaxed text-[#241c17]">“{currentLine.text}”</p>
          <button
            type="button"
            onClick={handleAdvanceDialogue}
            className="w-full cursor-pointer rounded-xl bg-[#3d5c52] px-4 py-3 text-xs font-bold text-[#f4f1ea] sm:text-sm"
          >
            {dialogueIdx < scene.dialogues.length - 1 ? 'Siguiente línea →' : 'Terminar conversación'}
          </button>
        </div>
      )}

      {sceneDone && (
        <button
          type="button"
          onClick={handleNextScene}
          className="w-full cursor-pointer rounded-xl bg-[#b83b36] px-4 py-3 text-sm font-bold text-white"
        >
          {scene.nextLabel}
        </button>
      )}
    </div>
  )
}
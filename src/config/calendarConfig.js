// Orden visual y tamaños variados (grandes y pequeños) tanto en celular como en PC
// Sin col-start/row-start fijos para evitar superposiciones; grid-flow-dense encaja todo limpio
export const COLLAGE_TILES = [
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

export const TONE_CLASSES = {
  red: 'bg-[#b83b36] hover:bg-[#a3312c] text-[#fff9f2] border-[#9e302b]',
  pink: 'bg-[#f2b5c4] hover:bg-[#e8a3b4] text-[#4b232c] border-[#e49cb0]',
  sage: 'bg-[#a3ad93] hover:bg-[#949f83] text-[#283329] border-[#8f9b7e]',
  pine: 'bg-[#3d5c52] hover:bg-[#334e45] text-[#f4f1ea] border-[#2e473f]',
  sand: 'bg-[#cfc4b4] hover:bg-[#c2b5a3] text-[#3d3128] border-[#bfb29f]',
}

export const MINIGAME_OPTIONS = [
  {
    id: 'catch_gifts',
    label: 'Juego del Día 7 · ¡Atrapa los regalos!',
  },
  {
    id: 'sleigh_race',
    label: 'Juego del Día 11 · Trineo Express (Carreras)',
  },
]

export const DAY7_ITEMS = [
  { emoji: '🎁', points: 10, label: '+10' },
  { emoji: '🎁', points: 10, label: '+10' },
  { emoji: '🐱', points: 25, label: '+25' },
  { emoji: '💖', points: 25, label: '+25' },
  { emoji: '🪨', points: -15, label: '-15' },
]

export function getDay7Reward(score) {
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

export function getSleighRaceReward(score) {
  if (score >= 900) {
    return {
      tier: 'Piloto estrella 🏆', 
      prize: 'Te llevo flores el próximo miercoles 🌹',
    }
  }
  if (score >= 600) {
    return {
      tier: 'Segundo lugar 🥈',
      prize: 'Tú eliges la peli/serie y lo que picamos en nuestra próxima tarde juntos 🍿',
    }
  }
  if (score >= 1) {
    return {
      tier: 'Tercer lugar 🥉',
      prize: 'Un dulce o bebida favorita de premio por llegar a la meta 🍫',
    }
  }
  return {
    tier: 'Premio 0 puntos 🎀',
    prize: 'Un cabezazo 🐐',
  }
}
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
  {
    id: 'first_meet_walk',
    label: 'Juego del Día 12 · Caminata por nuestros 3 meses',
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

export const DAY12_SCENES = [
  {
    id: 1,
    pixelStage: 'park',
    pixelPalette: { sky: '#cfe7f8', far: '#a9aaa8', ground: '#4b9b68', path: '#b8b8b2', accent: '#f17b2d' },
    place: '1 · El parque',
    bgClass: 'bg-[#dce7d5] border-[#a3ad93]',
    myPos: { x: 76, y: 78 },
    startHerPos: { x: 24, y: 78 },
    meetRadius: 7,
    mySprite: '🧑‍🦱',
    herSprite: '👧🏻',
    propEmoji: '🪑',
    promptHint: 'Acércate a la banca donde estoy esperando para empezar a hablar.',
    dialogues: [
      { speaker: 'Susan', text: '¡Hola! aqui estoy.' },
      { speaker: 'Rafa', text: 'Hola eras tuuu.' },
      { speaker: 'Susan', text: 'Te estaba observando desde lejos y si eras tu.' },
      { speaker: 'Rafa', text: 'Soy yo :3' },
      { speaker: 'Micho Narrador', text: 'y se pusieron a hablar blablabla' },
    ],
    nextLabel: 'Ir al puente colgante →',
  },
  {
    id: 2,
    pixelStage: 'bridge',
    pixelPalette: { sky: '#17243e', far: '#34445a', ground: '#29394a', path: '#8a755e', accent: '#f5d994' },
    place: '2 · El puente colgante y el cielo',
    bgClass: 'bg-[#dbe5ef] border-[#9bb0c7]',
    myPos: { x: 82, y: 57 },
    startHerPos: { x: 20, y: 57 },
    meetRadius: 7,
    mySprite: '🧑‍🦱',
    herSprite: '👧🏻',
    propEmoji: '🌉',
    promptHint: 'Cruza hacia mí cerca del puente para sentarnos a mirar el cielo.',
    dialogues: [
      { speaker: 'Susan', text: '¡Qué vista desde el puente! Se siente súper tranquilo por aquí.' },
      { speaker: 'Rafa', text: 'Mira el cielo, qué bonito se ve. ¿Qué tal si buscamos makis ahora?' },
      { speaker: 'Susan', text: '¡Súper sí! Vamos directo al restaurante de makis.' },
    ],
    nextLabel: 'Ir al restaurante de makis →',
  },
  {
    id: 3,
    pixelStage: 'makis',
    pixelPalette: { sky: '#d7d9d8', far: '#929796', ground: '#c6c9c7', path: '#e3e3df', accent: '#33443d' },
    place: '3 · El restaurante de makis',
    bgClass: 'bg-[#f4e3dc] border-[#dfb5a6]',
    walkTogether: true,
    arrivalPos: { x: 59, y: 76 },
    myPos: { x: 16, y: 76 },
    startHerPos: { x: 9, y: 76 },
    meetRadius: 3,
    mySprite: '🧑‍🦱',
    herSprite: '👧🏻',
    propEmoji: '🍣',
    promptHint: 'Toca el mapa o una flecha para ir juntos a la tienda de makis.',
    dialogues: [
      { speaker: 'Susan', text: '@#$*#! Esta cerrado.' },
      { speaker: 'Rafa', text: 'Tedible en maps dice que aun esta abierto, pipipi.' },
      { speaker: 'Susan', text: 'Vamonos wiiiii' },
      { speaker: 'Rafa', text: 'Siuuu vamos a ver que mas podemos comer' },
    ],
    nextLabel: 'Ir a buscar algo de comer →',
  },
  {
    id: 4,
    pixelStage: 'pizzeria',
    pixelPalette: { sky: '#e5e5e3', far: '#b9bcba', ground: '#c8c9c6', path: '#d8d0c4', accent: '#592022' },
    place: '4 · La pizzería',
    bgClass: 'bg-[#f6ead4] border-[#dec397]',
    walkTogether: true,
    arrivalPos: { x: 55, y: 79 },
    myPos: { x: 10, y: 79 },
    startHerPos: { x: 17, y: 79 },
    meetRadius: 3,
    mySprite: '🧑‍🦱',
    herSprite: '👧🏻',
    propEmoji: '🍕',
    promptHint: 'Toca el mapa o una flecha para ir juntos a la mesa y sentarnos.',
    dialogues: [
      { speaker: 'Rafa', text: 'Wii esta deliciosa la pizza.' },
      { speaker: 'Susan', text: 'Sip, muy rica.' },
      { speaker: 'Micho Narrador', text: 'y siguen hablando y hablando hasta que el tiempo pasa....' },
      { speaker: 'Rafa', text: 'Vamos te acompaño hasta tu casa.' },
    ],
    nextLabel: 'Irse a casa →',
  },
  {
    id: 5,
    pixelStage: 'street',
    pixelPalette: { sky: '#52617d', far: '#586e70', ground: '#485a4c', path: '#9b886d', accent: '#f2b5c4' },
    place: '5 · La esquina de tu calle',
    bgClass: 'bg-[#f5dce4] border-[#e49cb0]',
    meetRadius: 2,
    mySprite: '🧑‍🦱',
    herSprite: '👧🏻',
    propEmoji: '🏡',
    walkTogether: true,
    arrivalPos: { x: 78, y: 74 },
    myPos: { x: 10, y: 76 },
    startHerPos: { x: 17, y: 76 },
    promptHint: 'Toca el mapa o una flecha para acompañar a Susan hasta la esquina de su casa.',
    dialogues: [
      { speaker: 'Susan', text: 'Listo llegamos. Gracias por acompañarme hasta aquí.' },
      { speaker: 'Rafa', text: 'Fue bien bonito gracias a ti.' },
      { speaker: 'Susan', text: 'Allos Rafa.' },
      { speaker: 'Rafa', text: 'Allos Susan.' },
      { speaker: 'Micho Narrador', text: 'Se despidieron en la esquina y Rafa se fue con una sonrisa.' },
    ],
    nextLabel: 'Terminar nuestra primera cita ✨',
  },
]
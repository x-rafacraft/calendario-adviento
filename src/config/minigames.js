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
      prize: `Comodín especial a elección:\n  1. Te digo "Si" a todo por un día\n  2. Tu escoges todo lo que haremos en una salida a donde ir que comer y yo soy robot 🤖\n 3. Te mando un antojo que elijas por delivery 🍰`,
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
  if (score >= 800) {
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

export const MEMORY_HUNT_MEMORIES = [
  {
    id: 'first-flower',
    x: 18,
    y: 68,
    icon: '🌻',
    color: '#f2c84b',
    phrase: 'Cada que veo una flor lo primero que viene a mi mente son las buganvilias moradas que nos robamos xD y de cuanto te gustan las florecitas ♡.',
  },
  {
    id: 'little-letter',
    x: 34,
    y: 43,
    icon: '💌',
    color: '#f2b5c4',
    phrase: 'Todas las cartas que escribiste me hicieron sonreír sin saberlo las tengo guardadas y no dejo de leerlas cada que te pienso y no estas ♡.',
  },
  {
    id: 'shared-photo',
    x: 88,
    y: 58,
    icon: '📷',
    color: '#b5c8df',
    phrase: 'Recuerdo las fotos que tomamos juntos y sonrío porque deseo guardar mil momentos más contigo ♡.',
  },
  {
    id: 'favorite-treat',
    x: 75,
    y: 70,
    icon: '🍰',
    color: '#dba0a0',
    phrase: 'Compartir algo dulce contigo siempre vuelve más dulce el recuerdo te prometo que encontraremos ese pai de limón ♡.',
  },
  {
    id: 'pink-ribbon',
    x: 48,
    y: 54,
    icon: '🎀',
    color: '#e49cb0',
    phrase: 'Este lazo representa todos los pequeños detalles que me hacen amar cada momento contigo siempre hay algo que me haga recordarte ♡.',
  },
]

export const MEMORY_HUNT_FINAL_MESSAGE = '¡Muy bien mi amorcito encontraste los 5 recuerdos! Cada momento contigo es un tesoro que quiero conservar siempre. Gracias por elegir caminar a mi lado, te amo mucho ♡.'

export const COOKIE_TYPES = [
  {
    id: 'chocolate-chip',
    name: 'Chispas',
    emoji: '🍪',
    ingredients: ['harina', 'mantequilla', 'azucar', 'chispas'],
  },
  {
    id: 'gingerbread',
    name: 'Jengibre',
    emoji: '🫚',
    ingredients: ['harina', 'mantequilla', 'azucar', 'jengibre'],
  },
  {
    id: 'butter',
    name: 'Mantequilla',
    emoji: '🧈',
    ingredients: ['harina', 'mantequilla', 'azucar', 'vainilla'],
  },
]

export const COOKIE_INGREDIENTS = [
  { id: 'harina', name: 'Harina', emoji: '🌾' },
  { id: 'mantequilla', name: 'Mantequilla', emoji: '🧈' },
  { id: 'azucar', name: 'Azúcar', emoji: '🍚' },
  { id: 'chispas', name: 'Chispas', emoji: '🍫' },
  { id: 'jengibre', name: 'Jengibre', emoji: '🫚' },
  { id: 'vainilla', name: 'Vainilla', emoji: '🍦' },
]

export const COOKIE_TOPPINGS = [
  { id: 'marshmallow', name: 'Malvaviscos', emoji: '☁️' },
  { id: 'cinnamon', name: 'Canela', emoji: '🟤' },
  { id: 'cream', name: 'Crema', emoji: '🍦' },
]

export const COOKIE_BAKING_CONFIG = {
  ordersToWin: 3,
  gameSeconds: 100,
  patienceSeconds: 30,
  patiencePenalty: 8,
  mistakePenalty: 4,
  burnPenalty: 9,
  ovenTickMs: 100,
  ovenProgressPerTick: 1.1,
  cookieGoldenStart: 56,
  cookieGoldenEnd: 76,
  temperatureTickMs: 100,
  temperatureStep: 2.3,
  chocolateGoldenStart: 45,
  chocolateGoldenEnd: 68,
}
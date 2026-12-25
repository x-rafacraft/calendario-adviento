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

export const TREE_LIGHTS = [
  { id: 'red', name: 'Roja', color: '#e64b4b', frequency: 392, position: { left: '43%', top: '34%' } },
  { id: 'blue', name: 'Azul', color: '#4d9ee8', frequency: 440, position: { left: '57%', top: '34%' } },
  { id: 'gold', name: 'Dorada', color: '#f4c542', frequency: 494, position: { left: '36%', top: '50%' } },
  { id: 'pink', name: 'Rosa', color: '#ef79b5', frequency: 523, position: { left: '50%', top: '50%' } },
  { id: 'mint', name: 'Verde', color: '#51c996', frequency: 587, position: { left: '64%', top: '50%' } },
  { id: 'violet', name: 'Violeta', color: '#a47be5', frequency: 659, position: { left: '32%', top: '68%' } },
  { id: 'orange', name: 'Naranja', color: '#f18b45', frequency: 698, position: { left: '50%', top: '68%' } },
  { id: 'cyan', name: 'Turquesa', color: '#42c7cf', frequency: 784, position: { left: '68%', top: '68%' } },
]

export const TREE_LIGHTS_CONFIG = {
  roundLengths: [2, 3, 4, 5, 6, 7],
  lightOnMs: 380,
  lightPauseMs: 210,
  retryDelayMs: 850,
  toneDurationMs: 180,
}

export const LOST_STOCKING_ESCAPE_CONFIG = {
  title: 'La Media Perdida',
  phases: 4,
  entrance: {
    clueItem: 'reloj',
    searchHint: 'Busca algo que marque la hora, no lo que dé calor ni luz.',
    question: 'Tengo agujas pero no coso, marco el ritmo pero no bailo, y sé exactamente cuánto falta para medianoche. ¿Qué soy?',
    hint: 'Es el mismo objeto donde encontraste esta nota.',
    options: [
      { id: 'manecilla', label: 'Una manecilla', correct: false },
      { id: 'reloj', label: 'Un reloj', correct: true },
      { id: 'calendario', label: 'Un calendario', correct: false },
    ],
  },
  lock: {
    code: [7, 1, 5],
    hint: '1º: la cantidad de meses que cumplimos en abril <3. 2º: resta al Rafa menos la Susan. 3º: suma las cifras del día de tu cumpleaños.',
    clues: [
      '1er dígito: el dorsal de Cristiano Ronaldo',
      '2do dígito: por cuantas letras le gana mi nombre al tuyo.',
      '3er dígito: las cifras de tu día especial de setiembre sumadas entre sí.',
    ],
  },
  stockings: [
    { id: 'left-red', name: 'Roja de lunares', color: '#b83b36', pattern: 'Lunares', position: 'Izquierda', hasStar: false },
    { id: 'left-green', name: 'Verde de estrellas', color: '#0A693E', pattern: 'Estrellas', position: 'Izquierda', hasStar: true },
    { id: 'right-green', name: 'Verde sin estrella', color: '#5f8f67', pattern: 'Rayas', position: 'Derecha', hasStar: false },
    { id: 'right-pink', name: 'Rosa de estrella', color: '#f2b5c4', pattern: 'Estrellas', position: 'Derecha', hasStar: true },
  ],
  stockingCorrectId: 'right-pink',
  stockingClues: [
    'No lleva el color clásico de Papá Noel.',
    'Si está en el lado derecho, no tiene rayas.',
    'Solo una de las candidatas conservó su estrella.',
  ],
  stockingHint: 'Cruza las dos últimas pistas: descarta lo que no tenga estrella y revisa qué queda en pie.',
  finalMessage:
    'Mi bonita hermosa, ya casi llegamos al 25 >w< No sabes lo divertido que es hacer esto; me gusta, y mucho más hacerlo por ti, mi preciosa ♡\n\nEstoy muy feliz contigo, mi bonita :\'3 Este mes de diciembre fue muy lindo, ya que hicimos muchas cosas hasta ahora y aún faltan más, mi amor >w<♡\n\nTe amo con todo de mí, y amo todo de ti, mi amor, hasta lo más mínimo. Eres la chica que siempre estuvo en mis sueños y que ahora está a mi lado :\'3♡\n\nMi bonita preciosa, solo quiero que sepas lo que ya sabes xD, pero que no me canso de repetir: te quiero, te adoro, ¡te amooooo!! ♡',
}

export const CHRISTMAS_TREE_QUEST_CONFIG = {
  title: 'Camino al Árbol de Navidad',
  coupleCloser: 'Rafael: “Lo encendimos juntos, mi amor.”\nSusan: “Y lo mejor fue tenerte a mi lado.”',
  nearTreeDialogue: {
    rafael: 'Ya casi, mi bonita. ¿Encendemos el árbol juntos?',
    susan: 'Sí, Rafael. ¡Vamos los dos! ✨',
  },
  talkPhrases: [
    'Rafael: “Si el árbol se apaga, yo llevo una linterna… y tú llevas la sonrisa.”',
    'Susan: “Mira nomás, Rafael ya quiere repartir instrucciones navideñas.”',
    'Rafael: “Parece que hasta la nieve sabe que somos equipo.”',
  ],
  finalMessage: '¡Feliz Navidad, mi amorcito! Gracias por acompañarme en todo este calendario preciosa y encender juntos nuestro arbolito de navidad mi amor, me haces muy feliz y mucho mas saber que estoy a tu lado en todo este mes tan bonito >w<♡. Te amo mucho ♡',
  maps: [
    {
      id: 'plaza-lights', name: 'Plaza · Luces', itemIcon: '💡', itemName: 'series de luces', required: 3,
      phrase: 'Encontraste una serie de luces. El camino ya empieza a brillar.',
      dialogue: { rafael: 'Una luz menos perdida, mi bonita.', susan: '¡Vamos, juntos encontramos todas!' },
      items: [{ id: 'light-1', x: 18, y: 66 }, { id: 'light-2', x: 52, y: 48 }, { id: 'light-3', x: 82, y: 72 }],
    },
    {
      id: 'avenue-ornaments', name: 'Avenida · Esferas', itemIcon: '🎄', itemName: 'esferas navideñas', required: 3,
      phrase: 'La esfera encontró su lugar. El árbol necesita más color.',
      dialogue: { rafael: 'Yo cuido el camino mientras tú encuentras los adornos.', susan: 'Perfecto, mi equipo favorito.' },
      items: [{ id: 'ornament-1', x: 20, y: 52 }, { id: 'ornament-2', x: 48, y: 74 }, { id: 'ornament-3', x: 78, y: 42 }],
    },
    {
      id: 'mirador-star', name: 'Mirador · Estrella', itemIcon: '⭐', itemName: 'estrella', required: 1,
      phrase: 'La estrella estaba esperando este viaje. La llevamos al árbol.',
      dialogue: { rafael: 'Esta estrella brilla casi como tú.', susan: 'Ay, Rafael… ahora sí tenemos todo.' },
      items: [{ id: 'star-1', x: 50, y: 34 }],
    },
    {
      id: 'final-tree', name: 'El Árbol · Final', itemIcon: '🎄', itemName: 'árbol apagado', required: 1,
      phrase: 'El árbol está encendido. ¡Feliz Navidad!',
      dialogue: { rafael: '¿Listos para encenderlo juntos?', susan: 'Sí, mi amor. Presiona el árbol.' },
      items: [{ id: 'tree-1', x: 50, y: 46 }],
    },
  ],
}
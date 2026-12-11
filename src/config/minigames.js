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
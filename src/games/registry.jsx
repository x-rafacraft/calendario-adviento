import CatchGiftsMiniGame from '../components/CatchGiftsMiniGame'
import FirstMeetWalkGame from '../components/FirstMeetWalkGame'
import SleighRaceMiniGame from '../components/SleighRaceMiniGame'

const GAMES = [
  {
    id: 'catch_gifts',
    label: 'Juego del Día 7 · ¡Atrapa los regalos!',
    Component: CatchGiftsMiniGame,
  },
  {
    id: 'sleigh_race',
    label: 'Juego del Día 11 · Trineo Express (Carreras)',
    Component: SleighRaceMiniGame,
  },
  {
    id: 'first_meet_walk',
    label: 'Juego del Día 12 · Caminata por nuestros 3 meses',
    Component: FirstMeetWalkGame,
  },
]

export const MINIGAME_OPTIONS = GAMES.map(({ id, label }) => ({ id, label }))

export function renderMinigame(gameId) {
  const Game = GAMES.find((game) => game.id === gameId)?.Component
  return Game ? <Game /> : null
}
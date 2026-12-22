import CatchGiftsMiniGame from '../components/CatchGiftsMiniGame'
import ChristmasTreeQuestMiniGame from '../components/ChristmasTreeQuestMiniGame'
import CookieBakingMiniGame from '../components/CookieBakingMiniGame'
import FirstMeetWalkGame from '../components/FirstMeetWalkGame'
import MemoryHuntMiniGame from '../components/MemoryHuntMiniGame'
import MemoryPairsMiniGame from '../components/MemoryPairsMiniGame'
import PhotoPuzzleMiniGame from '../components/PhotoPuzzleMiniGame'
import SleighRaceMiniGame from '../components/SleighRaceMiniGame'
import TreeLightsMiniGame from '../components/TreeLightsMiniGame'
import LostStockingEscapeMiniGame from '../components/LostStockingEscapeMiniGame'

const GAMES = [
  {
    id: 'tree_lights',
    label: 'Encender las luces del árbol',
    Component: TreeLightsMiniGame,
  },
  {
    id: 'cookie_baking',
    label: 'Horneando galletas',
    Component: CookieBakingMiniGame,
  },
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
  {
    id: 'memory_hunt',
    label: 'Juego del Día 14 · Caza de recuerdos',
    Component: MemoryHuntMiniGame,
  },
  {
    id: 'memory_pairs',
    label: 'Juego del Día 19 · Memorama de parejas',
    Component: MemoryPairsMiniGame,
  },
  {
    id: 'photo_puzzle',
    label: 'Rompecabezas · Nuestra foto',
    Component: PhotoPuzzleMiniGame,
  },
  {
    id: 'lost_stocking_escape',
    label: 'La Media Perdida',
    Component: LostStockingEscapeMiniGame,
  },
  {
    id: 'christmas_tree_quest',
    label: 'Juego del Día 25 · Camino al Árbol de Navidad',
    Component: ChristmasTreeQuestMiniGame,
  },
]

export const MINIGAME_OPTIONS = GAMES.map(({ id, label }) => ({ id, label }))

export function renderMinigame(gameId, props = {}) {
  const Game = GAMES.find((game) => game.id === gameId)?.Component
  return Game ? <Game {...props} /> : null
}
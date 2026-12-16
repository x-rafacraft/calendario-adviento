import { useEffect, useState } from 'react'
import { CheckCircle2, Shuffle, Sparkles } from 'lucide-react'
import puzzleImage from '../utils/imagen/descarga.png'

const COLUMNS = 3
const ROWS = 4
const TILE_COUNT = COLUMNS * ROWS
const SCRAMBLE_MOVES = 80

function getNeighbors(index) {
  const neighbors = []
  const row = Math.floor(index / COLUMNS)
  const column = index % COLUMNS

  if (row > 0) neighbors.push(index - COLUMNS)
  if (row < ROWS - 1) neighbors.push(index + COLUMNS)
  if (column > 0) neighbors.push(index - 1)
  if (column < COLUMNS - 1) neighbors.push(index + 1)
  return neighbors
}

function createScrambledBoard() {
  const board = Array.from({ length: TILE_COUNT }, (_, index) => index)
  let emptyIndex = TILE_COUNT - 1
  let previousEmptyIndex = -1

  for (let move = 0; move < SCRAMBLE_MOVES; move += 1) {
    const options = getNeighbors(emptyIndex).filter((index) => index !== previousEmptyIndex)
    const nextIndex = options[Math.floor(Math.random() * options.length)]
    ;[board[emptyIndex], board[nextIndex]] = [board[nextIndex], board[emptyIndex]]
    previousEmptyIndex = emptyIndex
    emptyIndex = nextIndex
  }

  return board
}

const SOLVED_BOARD = Array.from({ length: TILE_COUNT }, (_, index) => index)

export default function PhotoPuzzleMiniGame({ onFinalMessageShown }) {
  const [board, setBoard] = useState(createScrambledBoard)
  const [moves, setMoves] = useState(0)
  const [phase, setPhase] = useState('playing')

  useEffect(() => {
    if (phase !== 'reveal') return undefined

    const timer = window.setTimeout(() => setPhase('success'), 3500)
    return () => window.clearTimeout(timer)
  }, [phase])

  useEffect(() => {
    if (phase !== 'success') return undefined

    const timer = window.setTimeout(() => {
      setPhase('message')
      onFinalMessageShown?.()
    }, 2500)
    return () => window.clearTimeout(timer)
  }, [phase, onFinalMessageShown])

  function startNewPuzzle() {
    setBoard(createScrambledBoard())
    setMoves(0)
    setPhase('playing')
  }

  function moveTile(index) {
    if (phase !== 'playing') return

    const emptyIndex = board.indexOf(TILE_COUNT - 1)
    if (!getNeighbors(emptyIndex).includes(index)) return

    const nextBoard = [...board]
    ;[nextBoard[emptyIndex], nextBoard[index]] = [nextBoard[index], nextBoard[emptyIndex]]
    setBoard(nextBoard)
    setMoves((count) => count + 1)

    if (nextBoard.every((tile, position) => tile === SOLVED_BOARD[position])) {
      setPhase('reveal')
    }
  }

  return (
    <section className="p-4 rounded-2xl bg-white border-2 border-[#cfc4b4] space-y-3.5">
      <header className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#b83b36]">
            Minijuego
          </p>
          <h3 className="text-base font-black text-[#241c17]">Rompecabezas ♡</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-[#f4f1ea] border border-[#cfc4b4] text-xs font-black text-[#241c17]">
            Movimientos: {moves}
          </span>
          <button
            type="button"
            onClick={startNewPuzzle}
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#3d5c52] text-white hover:bg-[#314b43] cursor-pointer"
            aria-label="Mezclar el rompecabezas"
            title="Mezclar"
          >
            <Shuffle className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="flex flex-col items-center gap-3">
        {(phase === 'playing' || phase === 'reveal') && (
        <div
          className={`grid w-full gap-0 shrink-0 transition-transform duration-300 ${phase === 'reveal' ? 'scale-[1.02]' : 'scale-100'}`}
          aria-label="Rompecabezas deslizante de doce piezas"
          style={{
            gridTemplateColumns: `repeat(${COLUMNS}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`,
            maxWidth: '210px',
            aspectRatio: `${COLUMNS} / ${ROWS}`,
          }}
        >
          {board.map((tile, index) => {
            const isEmpty = tile === TILE_COUNT - 1 && phase === 'playing'
            const isMovable = phase === 'playing' && getNeighbors(board.indexOf(TILE_COUNT - 1)).includes(index)

            return (
              <button
                key={tile}
                type="button"
                onClick={() => moveTile(index)}
                disabled={isEmpty || !isMovable}
                aria-label={isEmpty ? 'Espacio vacío' : `Mover pieza ${tile + 1}`}
                className={`h-full w-full min-w-0 min-h-0 border-0 rounded-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#b83b36] ${isEmpty ? 'bg-[#f4f1ea]' : 'cursor-pointer hover:brightness-110'}`}
                style={isEmpty ? undefined : {
                  backgroundImage: `url(${puzzleImage})`,
                  backgroundSize: `${COLUMNS * 100}% ${ROWS * 100}%`,
                  backgroundPosition: `${(tile % COLUMNS) * 50}% ${Math.floor(tile / COLUMNS) * (100 / (ROWS - 1))}%`,
                  backgroundRepeat: 'no-repeat',
                }}
              />
            )
          })}
        </div>
        )}

        {phase === 'reveal' && (
          <p className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#3d5c52] animate-pulse" role="status">
            <Sparkles className="h-4 w-4" />
            ¡Puzzle completo!
          </p>
        )}

        {phase === 'success' && (
          <div className="w-full py-8 text-center space-y-2 animate-[fade-in_500ms_ease-out_both]" role="status">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#3d5c52] animate-bounce" />
            <p className="text-xl font-black text-[#241c17]">¡Lo lograsteeee!</p>
          </div>
        )}

        {phase === 'message' ? (
          <div className="w-full space-y-3 text-center animate-[fade-in_500ms_ease-out_both]" role="status">
            <p className="text-sm leading-relaxed text-[#352920]">
              «No te amé un día y ya. Te seguire amando todos los días, como quien decide quedarse bajo la misma lluvia porque tú estás a su lado. No eres mi final feliz, eres mi historia que todavía se escribe.»
            </p>
            <p className="font-serif text-2xl font-extrabold italic text-[#b83b36]">
              Te amo preciosa ♡
            </p>
          </div>
        ) : phase === 'playing' ? (
          <p className="text-xs text-[#6d5d50] text-center" aria-live="polite">
            Desliza las piezas hacia el espacio vacío para reconstruir la foto.
          </p>
        ) : null}
      </div>
    </section>
  )
}
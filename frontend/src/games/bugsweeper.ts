export type Cell = {
  bug: boolean
  neighbours: number
  revealed: boolean
  flagged: boolean
}

export type Status = 'ready' | 'playing' | 'won' | 'lost'

export type Game = {
  rows: number
  columns: number
  bugs: number
  cells: Cell[]
  status: Status
  hit?: number
}

const EMPTY_CELL: Cell = { bug: false, neighbours: 0, revealed: false, flagged: false }

export function newGame(rows = 9, columns = 9, bugs = 10): Game {
  return {
    rows,
    columns,
    bugs,
    cells: Array.from({ length: rows * columns }, () => EMPTY_CELL),
    status: 'ready',
  }
}

export function reveal(game: Game, index: number, random: () => number = Math.random): Game {
  const cell = game.cells[index]
  if (isOver(game) || cell.revealed || cell.flagged) {
    return game
  }
  const cells = game.status === 'ready' ? placeBugs(game, index, random) : [...game.cells]
  if (cells[index].bug) {
    return {
      ...game,
      cells: cells.map((current) => (current.bug ? { ...current, revealed: true } : current)),
      status: 'lost',
      hit: index,
    }
  }
  revealFrom(game, cells, index)
  const won = cells.every((current) => current.bug || current.revealed)
  return { ...game, cells, status: won ? 'won' : 'playing' }
}

export function toggleFlag(game: Game, index: number): Game {
  const cell = game.cells[index]
  if (isOver(game) || cell.revealed) {
    return game
  }
  const cells = [...game.cells]
  cells[index] = { ...cell, flagged: !cell.flagged }
  return { ...game, cells }
}

export function bugsLeft(game: Game): number {
  return game.bugs - game.cells.filter(({ flagged }) => flagged).length
}

export function isOver(game: Game): boolean {
  return game.status === 'won' || game.status === 'lost'
}

function placeBugs(game: Game, safeIndex: number, random: () => number): Cell[] {
  const candidates = game.cells.map((_, index) => index).filter((index) => index !== safeIndex)
  const bugIndexes = new Set<number>()
  while (bugIndexes.size < game.bugs) {
    const [picked] = candidates.splice(Math.floor(random() * candidates.length), 1)
    bugIndexes.add(picked)
  }
  return game.cells.map((cell, index) => ({
    ...cell,
    bug: bugIndexes.has(index),
    neighbours: neighboursOf(game, index).filter((neighbour) => bugIndexes.has(neighbour)).length,
  }))
}

function revealFrom(game: Game, cells: Cell[], start: number) {
  const pending = [start]
  while (pending.length > 0) {
    const index = pending.pop()!
    const cell = cells[index]
    if (cell.revealed || cell.flagged) {
      continue
    }
    cells[index] = { ...cell, revealed: true }
    if (cell.neighbours === 0) {
      pending.push(...neighboursOf(game, index))
    }
  }
}

function neighboursOf({ rows, columns }: Game, index: number): number[] {
  const row = Math.floor(index / columns)
  const column = index % columns
  const neighbours: number[] = []
  for (let rowOffset = -1; rowOffset <= 1; rowOffset++) {
    for (let columnOffset = -1; columnOffset <= 1; columnOffset++) {
      const neighbourRow = row + rowOffset
      const neighbourColumn = column + columnOffset
      const inside =
        neighbourRow >= 0 &&
        neighbourRow < rows &&
        neighbourColumn >= 0 &&
        neighbourColumn < columns
      if (inside && (rowOffset !== 0 || columnOffset !== 0)) {
        neighbours.push(neighbourRow * columns + neighbourColumn)
      }
    }
  }
  return neighbours
}

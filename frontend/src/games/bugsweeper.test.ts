import { describe, expect, it } from 'vitest'
import { bugsLeft, isOver, newGame, reveal, toggleFlag } from './bugsweeper.ts'

const first = () => 0

function gameWithBugsInTheTopLeftCorner() {
  return reveal(newGame(3, 3, 2), 8, first)
}

describe('bugsweeper', () => {
  it('starts_a_hidden_9x9_board_with_10_bugs', () => {
    const game = newGame()

    expect(game.cells).toHaveLength(81)
    expect(game.cells.every(({ revealed, bug }) => !revealed && !bug)).toBe(true)
    expect(game.status).toBe('ready')
    expect(bugsLeft(game)).toBe(10)
  })

  it('never_places_a_bug_under_the_first_click', () => {
    const game = reveal(newGame(2, 2, 3), 0, first)

    expect(game.cells[0]).toMatchObject({ bug: false, revealed: true, neighbours: 3 })
    expect(game.cells.filter(({ bug }) => bug)).toHaveLength(3)
  })

  it('counts_the_bugs_around_each_cell', () => {
    const game = gameWithBugsInTheTopLeftCorner()

    expect(game.cells.map(({ neighbours }) => neighbours)).toEqual([1, 1, 1, 2, 2, 1, 0, 0, 0])
  })

  it('reveals_empty_areas_in_cascade', () => {
    const game = gameWithBugsInTheTopLeftCorner()

    expect(game.cells.map(({ revealed }) => revealed)).toEqual([
      false,
      false,
      false,
      true,
      true,
      true,
      true,
      true,
      true,
    ])
    expect(game.status).toBe('playing')
  })

  it('wins_when_every_safe_cell_is_revealed', () => {
    const game = reveal(gameWithBugsInTheTopLeftCorner(), 2)

    expect(game.status).toBe('won')
    expect(isOver(game)).toBe(true)
  })

  it('loses_when_revealing_a_bug_and_shows_every_bug', () => {
    const game = reveal(gameWithBugsInTheTopLeftCorner(), 0)

    expect(game.status).toBe('lost')
    expect(game.hit).toBe(0)
    expect(game.cells[0].revealed).toBe(true)
    expect(game.cells[1].revealed).toBe(true)
    expect(game.cells[2].revealed).toBe(false)
  })

  it('flags_and_unflags_a_hidden_cell', () => {
    const flagged = toggleFlag(newGame(), 4)

    expect(flagged.cells[4].flagged).toBe(true)
    expect(bugsLeft(flagged)).toBe(9)
    expect(toggleFlag(flagged, 4).cells[4].flagged).toBe(false)
  })

  it('does_not_reveal_a_flagged_cell', () => {
    const game = toggleFlag(gameWithBugsInTheTopLeftCorner(), 2)

    expect(reveal(game, 2)).toBe(game)
  })

  it('does_not_flag_a_revealed_cell', () => {
    const game = gameWithBugsInTheTopLeftCorner()

    expect(toggleFlag(game, 8)).toBe(game)
  })

  it('ignores_moves_once_the_game_is_over', () => {
    const game = reveal(gameWithBugsInTheTopLeftCorner(), 0)

    expect(reveal(game, 2)).toBe(game)
    expect(toggleFlag(game, 2)).toBe(game)
  })
})

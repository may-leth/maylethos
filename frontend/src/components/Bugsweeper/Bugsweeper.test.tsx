import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Bugsweeper from './Bugsweeper.tsx'

const cell = (row: number, column: number, state: string) =>
  screen.getByRole('button', { name: `Fila ${row}, columna ${column}: ${state}` })

function startNextToTheBugs() {
  vi.spyOn(Math, 'random').mockReturnValue(0)
  render(<Bugsweeper />)
  fireEvent.click(cell(2, 2, 'oculta'))
}

describe('Bugsweeper', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('starts_with_a_hidden_board_and_full_counters', () => {
    render(<Bugsweeper />)

    expect(screen.getAllByRole('button', { name: /oculta$/ })).toHaveLength(81)
    expect(screen.getByRole('img', { name: 'Bugs sin marcar: 10' })).toHaveTextContent('010')
    expect(screen.getByRole('img', { name: 'Segundos: 0' })).toHaveTextContent('000')
  })

  it('reveals_a_cell_and_counts_the_bugs_around_it', () => {
    startNextToTheBugs()

    expect(cell(2, 2, '4 bugs cerca')).toHaveTextContent('4')
  })

  it('flags_a_cell_with_the_right_click', () => {
    render(<Bugsweeper />)

    fireEvent.contextMenu(cell(5, 5, 'oculta'))

    expect(cell(5, 5, 'bandera')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Bugs sin marcar: 9' })).toBeInTheDocument()
  })

  it('flags_cells_in_flag_mode', () => {
    render(<Bugsweeper />)
    const flagMode = screen.getByRole('button', { name: '⚑ Modo bandera' })

    fireEvent.click(flagMode)
    fireEvent.click(cell(5, 5, 'oculta'))

    expect(flagMode).toHaveAttribute('aria-pressed', 'true')
    expect(cell(5, 5, 'bandera')).toBeInTheDocument()
  })

  it('counts_the_seconds_while_playing', async () => {
    vi.useFakeTimers()
    startNextToTheBugs()

    await act(() => vi.advanceTimersByTimeAsync(3000))

    expect(screen.getByRole('img', { name: 'Segundos: 3' })).toHaveTextContent('003')
  })

  it('shows_how_mayleth_would_fix_the_bug_you_hit', () => {
    startNextToTheBugs()

    fireEvent.click(cell(1, 1, 'oculta'))

    const dialog = screen.getByRole('alertdialog', { name: 'Bug encontrado' })
    expect(dialog).toHaveTextContent('Así lo arreglaría yo: Curiosidad.')
    expect(screen.getByRole('button', { name: 'Otra partida' })).toHaveFocus()
    expect(cell(1, 1, 'bug')).toBeInTheDocument()
  })

  it('celebrates_a_clean_board', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    render(<Bugsweeper />)

    fireEvent.click(cell(9, 9, 'oculta'))

    expect(screen.getByRole('alertdialog', { name: '¡Código limpio!' })).toHaveTextContent(
      'Has encontrado los 10 bugs.',
    )
  })

  it('starts_a_new_game_from_the_dialog', () => {
    startNextToTheBugs()
    fireEvent.click(cell(1, 1, 'oculta'))

    fireEvent.click(screen.getByRole('button', { name: 'Otra partida' }))

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /oculta$/ })).toHaveLength(81)
  })

  it('starts_a_new_game_from_the_face', () => {
    startNextToTheBugs()

    fireEvent.click(screen.getByRole('button', { name: 'Nueva partida' }))

    expect(screen.getAllByRole('button', { name: /oculta$/ })).toHaveLength(81)
    expect(screen.getByRole('img', { name: 'Segundos: 0' })).toBeInTheDocument()
  })
})

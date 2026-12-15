import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchRanking, finishGame, saveScore, startGame } from '../../api/bugsweeper.ts'
import LanguageProvider from '../../i18n/LanguageProvider.tsx'
import Bugsweeper from './Bugsweeper.tsx'

vi.mock('../../api/bugsweeper.ts', () => ({
  fetchRanking: vi.fn(),
  finishGame: vi.fn(),
  saveScore: vi.fn(),
  startGame: vi.fn(),
}))

const RANKING = [
  { position: 1, nickname: 'pato_dev', seconds: 42 },
  { position: 2, nickname: 'may_dev', seconds: 51 },
]

const cell = (row: number, column: number, state: string) =>
  screen.getByRole('button', { name: `Fila ${row}, columna ${column}: ${state}` })

async function renderGame() {
  render(<Bugsweeper />)
  await screen.findByRole('button', { name: 'Ranking' })
  await act(() => Promise.resolve())
}

async function startNextToTheBugs() {
  vi.spyOn(Math, 'random').mockReturnValue(0)
  await renderGame()
  fireEvent.click(cell(2, 2, 'oculta'))
}

async function winInOneClick() {
  vi.spyOn(Math, 'random').mockReturnValue(0)
  await renderGame()
  fireEvent.click(cell(9, 9, 'oculta'))
}

describe('Bugsweeper', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(fetchRanking).mockResolvedValue(RANKING)
    vi.mocked(startGame).mockResolvedValue('game-1')
    vi.mocked(finishGame).mockResolvedValue({ seconds: 38, newRecord: true })
    vi.mocked(saveScore).mockResolvedValue({
      status: 'saved',
      score: { nickname: 'may_dev', seconds: 38, improved: true },
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
    localStorage.clear()
  })

  it('starts_with_a_hidden_board_and_full_counters', async () => {
    await renderGame()

    expect(screen.getAllByRole('button', { name: /oculta$/ })).toHaveLength(81)
    expect(screen.getByRole('img', { name: 'Bugs sin marcar: 10' })).toHaveTextContent('010')
    expect(screen.getByRole('img', { name: 'Segundos: 0' })).toHaveTextContent('000')
  })

  it('reveals_a_cell_and_counts_the_bugs_around_it', async () => {
    await startNextToTheBugs()

    expect(cell(2, 2, '4 bugs cerca')).toHaveTextContent('4')
  })

  it('flags_a_cell_with_the_right_click', async () => {
    await renderGame()

    fireEvent.contextMenu(cell(5, 5, 'oculta'))

    expect(cell(5, 5, 'bandera')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Bugs sin marcar: 9' })).toBeInTheDocument()
  })

  it('flags_cells_in_flag_mode', async () => {
    await renderGame()
    const flagMode = screen.getByRole('button', { name: '⚑ Modo bandera' })

    fireEvent.click(flagMode)
    fireEvent.click(cell(5, 5, 'oculta'))

    expect(flagMode).toHaveAttribute('aria-pressed', 'true')
    expect(cell(5, 5, 'bandera')).toBeInTheDocument()
    expect(startGame).not.toHaveBeenCalled()
  })

  it('counts_the_seconds_while_playing', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    await renderGame()
    vi.useFakeTimers()
    fireEvent.click(cell(2, 2, 'oculta'))

    await act(() => vi.advanceTimersByTimeAsync(3000))

    expect(screen.getByRole('img', { name: 'Segundos: 3' })).toHaveTextContent('003')
  })

  it('starts_a_game_on_the_server_with_the_first_click', async () => {
    await startNextToTheBugs()
    fireEvent.click(cell(5, 5, 'oculta'))

    expect(startGame).toHaveBeenCalledTimes(1)
  })

  it('shows_how_mayleth_would_fix_the_bug_you_hit', async () => {
    await startNextToTheBugs()

    fireEvent.click(cell(1, 1, 'oculta'))

    const dialog = screen.getByRole('alertdialog', { name: 'Bug encontrado' })
    expect(dialog).toHaveTextContent('Así lo arreglaría yo: Curiosidad.')
    expect(screen.getByRole('button', { name: 'Otra partida' })).toHaveFocus()
    expect(cell(1, 1, 'bug')).toBeInTheDocument()
    expect(finishGame).not.toHaveBeenCalled()
  })

  it('reveals_empty_cells_when_the_board_is_clean', async () => {
    vi.mocked(startGame).mockRejectedValue(new Error('offline'))
    await winInOneClick()

    expect(cell(9, 9, 'vacía')).toHaveTextContent('')
  })

  it('celebrates_a_clean_board_without_the_api', async () => {
    vi.mocked(startGame).mockRejectedValue(new Error('offline'))
    await winInOneClick()
    await act(() => Promise.resolve())

    expect(screen.getByRole('alertdialog', { name: '¡Código limpio!' })).toHaveTextContent(
      'Has encontrado los 10 bugs.',
    )
    expect(finishGame).not.toHaveBeenCalled()
    expect(screen.queryByRole('textbox', { name: 'Tu mote' })).not.toBeInTheDocument()
  })

  it('keeps_the_game_working_when_finishing_fails', async () => {
    vi.mocked(finishGame).mockRejectedValue(new Error('offline'))
    await winInOneClick()
    await act(() => Promise.resolve())

    expect(screen.getByRole('alertdialog', { name: '¡Código limpio!' })).toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: 'Tu mote' })).not.toBeInTheDocument()
  })

  it('celebrates_a_new_record_measured_by_the_server', async () => {
    await winInOneClick()

    const dialog = await screen.findByRole('alertdialog', { name: '¡Nuevo récord!' })
    expect(dialog).toHaveTextContent('Has terminado en 38 s, el mejor tiempo hasta ahora.')
    expect(finishGame).toHaveBeenCalledWith('game-1')
    expect(screen.getByRole('textbox', { name: 'Tu mote' })).toHaveFocus()
  })

  it('says_clean_code_when_the_time_is_not_a_record', async () => {
    vi.mocked(finishGame).mockResolvedValue({ seconds: 50, newRecord: false })
    await winInOneClick()

    expect(await screen.findByText('Has encontrado los 10 bugs en 50 s.')).toBeInTheDocument()
    expect(screen.getByRole('alertdialog', { name: '¡Código limpio!' })).toBeInTheDocument()
  })

  it('saves_the_score_and_shows_the_ranking', async () => {
    vi.mocked(fetchRanking)
      .mockResolvedValueOnce(RANKING)
      .mockResolvedValueOnce([
        { position: 1, nickname: 'may_dev', seconds: 38 },
        { position: 2, nickname: 'pato_dev', seconds: 42 },
      ])
    await winInOneClick()
    const nickname = await screen.findByRole('textbox', { name: 'Tu mote' })

    fireEvent.change(nickname, { target: { value: '  may_dev ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar en el ranking' }))

    expect(await screen.findByRole('region', { name: 'Ranking de Buscabugs' })).toBeInTheDocument()
    expect(saveScore).toHaveBeenCalledWith('game-1', 'may_dev')
    expect(await screen.findByRole('rowheader', { name: 'may_dev (tú)' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Récord' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Volver al juego' })).toHaveFocus()
  })

  it('shows_the_saved_score_when_coming_back_to_the_board', async () => {
    vi.mocked(saveScore).mockResolvedValue({
      status: 'saved',
      score: { nickname: 'may_dev', seconds: 30, improved: false },
    })
    await winInOneClick()
    fireEvent.change(await screen.findByRole('textbox', { name: 'Tu mote' }), {
      target: { value: 'may_dev' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar en el ranking' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Volver al juego' }))

    expect(screen.getByText('may_dev ya tenía un tiempo mejor: 30 s.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Otra partida' })).toHaveFocus()

    fireEvent.click(screen.getByRole('button', { name: 'Ver ranking' }))

    expect(screen.getByRole('region', { name: 'Ranking de Buscabugs' })).toBeInTheDocument()
  })

  it('confirms_an_improved_score', async () => {
    await winInOneClick()
    fireEvent.change(await screen.findByRole('textbox', { name: 'Tu mote' }), {
      target: { value: 'may_dev' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar en el ranking' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Volver al juego' }))

    expect(screen.getByText('Guardado: may_dev, 38 s.')).toBeInTheDocument()
  })

  it('rejects_an_invalid_nickname_without_calling_the_api', async () => {
    await winInOneClick()

    fireEvent.change(await screen.findByRole('textbox', { name: 'Tu mote' }), {
      target: { value: 'ab' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar en el ranking' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Ese mote no vale. Prueba con otro.')
    expect(screen.getByRole('textbox', { name: 'Tu mote' })).toHaveAttribute('aria-invalid', 'true')
    expect(saveScore).not.toHaveBeenCalled()
  })

  it.each([
    ['invalid', 'Ese mote no vale. Prueba con otro.'],
    ['rate-limited', 'Has guardado muchos tiempos seguidos. Prueba dentro de un rato.'],
  ] as const)('explains_the_%s_answer', async (status, message) => {
    vi.mocked(saveScore).mockResolvedValue({ status })
    await winInOneClick()
    fireEvent.change(await screen.findByRole('textbox', { name: 'Tu mote' }), {
      target: { value: 'may_dev' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Guardar en el ranking' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(message)
    expect(screen.getByRole('button', { name: 'Guardar en el ranking' })).toBeEnabled()
  })

  it('explains_when_saving_fails', async () => {
    vi.mocked(saveScore).mockRejectedValue(new Error('offline'))
    await winInOneClick()
    fireEvent.change(await screen.findByRole('textbox', { name: 'Tu mote' }), {
      target: { value: 'may_dev' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Guardar en el ranking' }))

    expect(screen.getByRole('button', { name: 'Guardando...' })).toBeDisabled()
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se ha podido guardar. Inténtalo otra vez.',
    )
  })

  it('ignores_a_finished_game_after_starting_another', async () => {
    let resolveFinish: (value: { seconds: number; newRecord: boolean }) => void = () => {}
    vi.mocked(finishGame).mockReturnValue(
      new Promise((resolve) => {
        resolveFinish = resolve
      }),
    )
    await winInOneClick()
    await act(() => Promise.resolve())

    fireEvent.click(screen.getByRole('button', { name: 'Otra partida' }))
    await act(async () => resolveFinish({ seconds: 38, newRecord: true }))
    vi.mocked(startGame).mockRejectedValue(new Error('offline'))
    fireEvent.click(cell(9, 9, 'oculta'))
    await act(() => Promise.resolve())

    expect(screen.getByRole('alertdialog', { name: '¡Código limpio!' })).toBeInTheDocument()
  })

  it('starts_a_new_game_from_the_dialog', async () => {
    await startNextToTheBugs()
    fireEvent.click(cell(1, 1, 'oculta'))

    fireEvent.click(screen.getByRole('button', { name: 'Otra partida' }))

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /oculta$/ })).toHaveLength(81)
  })

  it('starts_a_new_game_from_the_face', async () => {
    await startNextToTheBugs()

    fireEvent.click(screen.getByRole('button', { name: 'Nueva partida' }))

    expect(screen.getAllByRole('button', { name: /oculta$/ })).toHaveLength(81)
    expect(screen.getByRole('img', { name: 'Segundos: 0' })).toBeInTheDocument()
  })

  it('shows_the_current_record_above_the_board', async () => {
    await renderGame()

    expect(screen.getByText('Récord:', { exact: false })).toHaveTextContent(
      'Récord: 42 s · pato_dev',
    )
  })

  it('invites_to_set_the_first_record', async () => {
    vi.mocked(fetchRanking).mockResolvedValue([])
    await renderGame()

    expect(screen.getByText('Aún no hay récord. ¡Estrénalo!')).toBeInTheDocument()
  })

  it('hides_the_record_when_the_ranking_is_unavailable', async () => {
    vi.mocked(fetchRanking).mockRejectedValue(new Error('offline'))
    await renderGame()

    expect(screen.queryByText(/Récord/)).not.toBeInTheDocument()
  })

  it('opens_the_ranking_and_comes_back_to_the_game', async () => {
    await renderGame()

    fireEvent.click(screen.getByRole('button', { name: 'Ranking' }))

    expect(screen.getByRole('cell', { name: 'Récord' })).toBeInTheDocument()
    expect(screen.getByRole('rowheader', { name: 'pato_dev' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '2' })).toBeInTheDocument()
    expect(screen.getByText('Se guarda el mejor tiempo de cada mote.')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Volver al juego' }))

    expect(screen.getByRole('button', { name: 'Ranking' })).toHaveFocus()
  })

  it('says_when_nobody_has_saved_a_time', async () => {
    vi.mocked(fetchRanking).mockResolvedValue([])
    await renderGame()

    fireEvent.click(screen.getByRole('button', { name: 'Ranking' }))

    expect(screen.getByText('Nadie ha guardado su tiempo todavía.')).toBeInTheDocument()
  })

  it('says_when_the_ranking_is_unavailable', async () => {
    vi.mocked(fetchRanking).mockRejectedValue(new Error('offline'))
    await renderGame()

    fireEvent.click(screen.getByRole('button', { name: 'Ranking' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'El ranking no está disponible ahora mismo.',
    )
  })

  it('says_while_the_ranking_is_loading', async () => {
    vi.mocked(fetchRanking).mockReturnValue(new Promise(() => {}))
    render(<Bugsweeper />)

    fireEvent.click(screen.getByRole('button', { name: 'Ranking' }))

    expect(screen.getByRole('status')).toHaveTextContent('Cargando el ranking...')
  })

  it('plays_in_english', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    localStorage.setItem('maylethos:language', 'en')
    render(
      <LanguageProvider>
        <Bugsweeper />
      </LanguageProvider>,
    )
    await screen.findByText('Record:', { exact: false })

    fireEvent.click(screen.getByRole('button', { name: 'Row 2, column 2: hidden' }))

    expect(
      screen.getByRole('button', { name: 'Row 2, column 2: 4 bugs nearby' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Row 1, column 1: hidden' })).toBeInTheDocument()
    expect(screen.getByText('Record:', { exact: false })).toHaveTextContent(
      'Record: 42 s · pato_dev',
    )
  })
})

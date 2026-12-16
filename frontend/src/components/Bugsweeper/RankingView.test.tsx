import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchRanking } from '../../api/bugsweeper.ts'
import RankingView from './RankingView.tsx'

vi.mock('../../api/bugsweeper.ts', () => ({ fetchRanking: vi.fn() }))

const RANKING = [
  { position: 1, nickname: 'pato_dev', seconds: 42 },
  { position: 2, nickname: 'may_dev', seconds: 51 },
]

describe('RankingView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(fetchRanking).mockResolvedValue(RANKING)
  })

  it('shows_the_ranking_with_a_trophy_for_the_record', async () => {
    render(<RankingView />)

    expect(await screen.findByRole('rowheader', { name: 'pato_dev' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'Récord' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '2' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '51 s' })).toBeInTheDocument()
    expect(screen.getByText('Se guarda el mejor tiempo de cada mote.')).toBeInTheDocument()
  })

  it('highlights_your_nickname_in_any_letter_case', async () => {
    render(<RankingView highlight="MAY_DEV" />)

    expect(await screen.findByRole('rowheader', { name: 'may_dev (tú)' })).toBeInTheDocument()
  })

  it('marks_you_when_you_hold_the_record', async () => {
    render(<RankingView highlight="pato_dev" />)

    expect(await screen.findByRole('rowheader', { name: 'pato_dev (tú)' })).toBeInTheDocument()
  })

  it('says_when_nobody_has_saved_a_time', async () => {
    vi.mocked(fetchRanking).mockResolvedValue([])
    render(<RankingView />)

    expect(await screen.findByText('Nadie ha guardado su tiempo todavía.')).toBeInTheDocument()
  })

  it('says_when_the_ranking_is_unavailable', async () => {
    vi.mocked(fetchRanking).mockRejectedValue(new Error('offline'))
    render(<RankingView />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El ranking no está disponible ahora mismo.',
    )
  })

  it('says_while_the_ranking_is_loading', () => {
    vi.mocked(fetchRanking).mockReturnValue(new Promise(() => {}))
    render(<RankingView />)

    expect(screen.getByRole('status')).toHaveTextContent('Cargando el ranking...')
  })
})

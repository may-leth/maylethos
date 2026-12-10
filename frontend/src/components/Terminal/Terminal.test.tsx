import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchProfile, type Profile } from '../../api/profile.ts'
import Terminal from './Terminal.tsx'

vi.mock('../../api/profile.ts')

const PROMPT = 'C:\\Documents and Settings\\Mayleth>'
const PROFILE: Profile = { name: 'Ada', role: 'Backend', stack: [] }

function renderTerminal(onOpenContact = vi.fn(), onQuack = vi.fn(), onOpenProject = vi.fn()) {
  render(<Terminal onOpenContact={onOpenContact} onOpenProject={onOpenProject} onQuack={onQuack} />)
  return screen.getByLabelText<HTMLInputElement>(PROMPT)
}

function type(input: HTMLInputElement, text: string) {
  fireEvent.change(input, { target: { value: text } })
}

function run(input: HTMLInputElement, command: string) {
  type(input, command)
  fireEvent.submit(input.form!)
}

function press(input: HTMLInputElement, key: string) {
  fireEvent.keyDown(input, { key })
}

const suggestions = () => within(screen.getByRole('group', { name: 'Sugerencias de comandos' }))

describe('Terminal', () => {
  afterEach(() => {
    vi.resetAllMocks()
  })

  it('shows_the_banner', () => {
    renderTerminal()

    expect(screen.getByText('MaylethOS XP [Versión 5.1.2600]')).toBeInTheDocument()
    expect(screen.getByText(/Si tarda, no es Internet Explorer/)).toBeInTheDocument()
  })

  it('runs_a_command_and_shows_its_output', () => {
    const input = renderTerminal()

    run(input, 'help')

    expect(screen.getByText(`${PROMPT}help`)).toBeInTheDocument()
    expect(screen.getByText(/^Comandos: help/)).toBeInTheDocument()
    expect(input).toHaveValue('')
  })

  it('ignores_empty_commands', () => {
    const input = renderTerminal()

    run(input, '   ')

    expect(screen.getAllByText(PROMPT)).toHaveLength(1)
  })

  it('clears_the_screen', () => {
    const input = renderTerminal()
    run(input, 'help')

    run(input, 'cls')

    expect(screen.queryByText(/^Comandos:/)).not.toBeInTheDocument()
  })

  it('adds_the_api_response_below_the_request', async () => {
    vi.mocked(fetchProfile).mockResolvedValue(PROFILE)
    const input = renderTerminal()

    run(input, 'whoami')

    expect(screen.getByText('GET /api/me')).toBeInTheDocument()
    expect(await screen.findByText('"name": "Ada",')).toBeInTheDocument()
  })

  it('shows_an_error_when_the_api_fails', async () => {
    vi.mocked(fetchProfile).mockRejectedValue(new Error('API responded with 500'))
    const input = renderTerminal()

    run(input, 'whoami')

    expect(
      await screen.findByText('No se ha podido conectar con la API. Inténtalo en un rato.'),
    ).toBeInTheDocument()
  })

  it('drops_a_late_response_after_clearing_the_screen', async () => {
    let answer: (profile: Profile) => void = () => {}
    vi.mocked(fetchProfile).mockReturnValue(
      new Promise((resolve) => {
        answer = resolve
      }),
    )
    const input = renderTerminal()
    run(input, 'whoami')
    run(input, 'cls')
    run(input, 'help')

    await act(async () => answer(PROFILE))

    expect(screen.getByText(`${PROMPT}help`)).toBeInTheDocument()
    expect(screen.queryByText('"name": "Ada",')).not.toBeInTheDocument()
  })

  it('opens_the_contact_window_after_a_moment', async () => {
    vi.useFakeTimers()
    const onOpenContact = vi.fn()
    const input = renderTerminal(onOpenContact)

    run(input, 'contacto')

    expect(screen.getByText('Abriendo Contacta conmigo...')).toBeInTheDocument()
    expect(onOpenContact).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1000)
    expect(onOpenContact).toHaveBeenCalledOnce()
    vi.useRealTimers()
  })

  it('does_not_open_the_contact_window_after_being_closed', async () => {
    vi.useFakeTimers()
    const onOpenContact = vi.fn()
    const input = renderTerminal(onOpenContact)
    run(input, 'contacto')

    cleanup()
    await vi.advanceTimersByTimeAsync(1000)

    expect(onOpenContact).not.toHaveBeenCalled()
    vi.useRealTimers()
  })

  it('opens_a_project_after_a_moment', async () => {
    vi.useFakeTimers()
    const onOpenProject = vi.fn()
    const input = renderTerminal(vi.fn(), vi.fn(), onOpenProject)

    run(input, 'open peephole')

    expect(screen.getByText('Abriendo C:\\Proyectos\\peephole...')).toBeInTheDocument()
    expect(onOpenProject).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1000)
    expect(onOpenProject).toHaveBeenCalledWith('peephole')
    vi.useRealTimers()
  })

  it('quacks_when_running_cuac', () => {
    const onQuack = vi.fn()
    const input = renderTerminal(vi.fn(), onQuack)

    run(input, 'cuac')

    expect(screen.getByText('¡CUAC!')).toBeInTheDocument()
    expect(onQuack).toHaveBeenCalledOnce()
  })

  it('keeps_the_last_twelve_entries', () => {
    const input = renderTerminal()

    for (let number = 1; number <= 13; number++) {
      run(input, `orden${number}`)
    }

    expect(screen.queryByText(`${PROMPT}orden1`)).not.toBeInTheDocument()
    expect(screen.getByText(`${PROMPT}orden2`)).toBeInTheDocument()
    expect(screen.getByText(`${PROMPT}orden13`)).toBeInTheDocument()
  })

  it('browses_the_history_with_the_arrows', () => {
    const input = renderTerminal()
    run(input, 'help')
    run(input, 'cls')

    press(input, 'ArrowUp')
    expect(input).toHaveValue('cls')
    press(input, 'ArrowUp')
    expect(input).toHaveValue('help')
    press(input, 'ArrowUp')
    expect(input).toHaveValue('help')
    press(input, 'ArrowDown')
    expect(input).toHaveValue('cls')
    press(input, 'ArrowDown')
    expect(input).toHaveValue('')
  })

  it('ignores_the_arrows_without_history', () => {
    const input = renderTerminal()

    press(input, 'ArrowUp')
    press(input, 'ArrowDown')

    expect(input).toHaveValue('')
  })

  it('leaves_the_history_when_typing', () => {
    const input = renderTerminal()
    run(input, 'help')
    press(input, 'ArrowUp')

    type(input, 'c')
    press(input, 'ArrowDown')

    expect(input).toHaveValue('c')
  })

  it('autocompletes_with_the_right_arrow', () => {
    const input = renderTerminal()
    type(input, 'sud')

    press(input, 'ArrowRight')

    expect(input).toHaveValue('sudo contratar-mayleth')
  })

  it('does_not_autocomplete_when_the_cursor_is_not_at_the_end', () => {
    const input = renderTerminal()
    type(input, 'sud')
    input.setSelectionRange(1, 1)

    press(input, 'ArrowRight')

    expect(input).toHaveValue('sud')
  })

  it.each(['', 'xyz', 'cls'])('does_not_autocomplete_%j', (text) => {
    const input = renderTerminal()
    type(input, text)

    press(input, 'ArrowRight')

    expect(input).toHaveValue(text)
  })

  it('ignores_other_keys', () => {
    const input = renderTerminal()
    type(input, 'he')

    press(input, 'Tab')

    expect(input).toHaveValue('he')
  })

  it('filters_the_suggestions_while_typing', () => {
    const input = renderTerminal()

    type(input, 'c')

    expect(
      suggestions()
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual(['contacto · escríbeme', 'cls · limpiar pantalla'])
  })

  it('runs_a_suggestion_when_clicked', () => {
    renderTerminal()

    fireEvent.click(suggestions().getByRole('button', { name: /^help/ }))

    expect(screen.getByText(`${PROMPT}help`)).toBeInTheDocument()
  })
})

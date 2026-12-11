import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchProject, fetchProjects } from '../../api/projects.ts'
import { playQuack } from '../../sound/quack.ts'
import Desktop from './Desktop.tsx'

vi.mock('../../api/projects.ts')
vi.mock('../../sound/quack.ts')

const TERMINAL = 'C:\\WINDOWS\\system32\\cmd.exe - ssh mayleth@portfolio'
const PROMPT = 'C:\\Documents and Settings\\Mayleth>'

function runInTerminal(command: string) {
  fireEvent.click(screen.getByRole('button', { name: 'Símbolo del sistema' }))
  const input = screen.getByLabelText<HTMLInputElement>(PROMPT)
  fireEvent.change(input, { target: { value: command } })
  fireEvent.submit(input.form!)
}

describe('Desktop', () => {
  afterEach(() => {
    vi.resetAllMocks()
    localStorage.clear()
  })

  it('starts_without_open_windows', () => {
    render(<Desktop />)

    expect(screen.queryByRole('region', { name: 'Proyectos' })).not.toBeInTheDocument()
  })

  it('opens_the_projects_window_from_its_icon', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)

    fireEvent.click(screen.getByRole('button', { name: 'Proyectos' }))

    expect(screen.getByRole('region', { name: 'Proyectos' })).toBeInTheDocument()
  })

  it('closes_the_projects_window', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)
    fireEvent.click(screen.getByRole('button', { name: 'Proyectos' }))

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(screen.queryByRole('region', { name: 'Proyectos' })).not.toBeInTheDocument()
  })

  it('returns_focus_to_the_icon_after_closing_its_window', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)
    const icon = screen.getByRole('button', { name: 'Proyectos' })
    icon.focus()
    fireEvent.click(icon)

    fireEvent.keyDown(screen.getByRole('region', { name: 'Proyectos' }), { key: 'Escape' })

    expect(icon).toHaveFocus()
  })

  it('opens_the_contact_window_from_its_icon', () => {
    render(<Desktop />)

    fireEvent.click(screen.getByRole('button', { name: 'Contacta conmigo' }))

    expect(screen.getByRole('region', { name: 'Contacta conmigo' })).toBeInTheDocument()
  })

  it('keeps_several_windows_open', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)
    fireEvent.click(screen.getByRole('button', { name: 'Proyectos' }))

    fireEvent.click(screen.getByRole('button', { name: 'Contacta conmigo' }))

    expect(screen.getByRole('region', { name: 'Proyectos' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Contacta conmigo' })).toHaveFocus()
  })

  it('returns_focus_to_the_last_used_icon_after_switching_windows', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)
    const projectsIcon = screen.getByRole('button', { name: 'Proyectos' })
    projectsIcon.focus()
    fireEvent.click(projectsIcon)
    const contactIcon = screen.getByRole('button', { name: 'Contacta conmigo' })
    contactIcon.focus()
    fireEvent.click(contactIcon)

    const contactWindow = screen.getByRole('region', { name: 'Contacta conmigo' })
    fireEvent.click(within(contactWindow).getByRole('button', { name: 'Cerrar' }))

    expect(contactIcon).toHaveFocus()
  })

  it('opens_the_terminal_from_its_icon', () => {
    render(<Desktop />)

    fireEvent.click(screen.getByRole('button', { name: 'Símbolo del sistema' }))

    expect(screen.getByRole('region', { name: TERMINAL })).toBeInTheDocument()
  })

  it('opens_the_contact_window_from_the_terminal', async () => {
    vi.useFakeTimers()
    render(<Desktop />)
    runInTerminal('contacto')

    await act(() => vi.advanceTimersByTimeAsync(1000))

    expect(screen.getByRole('region', { name: TERMINAL })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Contacta conmigo' })).toHaveFocus()
    vi.useRealTimers()
  })

  it('releases_a_flock_of_ducks_on_cuac', async () => {
    vi.useFakeTimers()
    render(<Desktop />)

    runInTerminal('cuac')

    expect(screen.getByTestId('duck-flock')).toBeInTheDocument()
    await act(() => vi.advanceTimersByTimeAsync(3200))
    expect(screen.queryByTestId('duck-flock')).not.toBeInTheDocument()
    vi.useRealTimers()
  })

  it('keeps_the_ducks_while_quacking_again', async () => {
    vi.useFakeTimers()
    render(<Desktop />)
    runInTerminal('cuac')
    await act(() => vi.advanceTimersByTimeAsync(2000))

    runInTerminal('cuac')
    await act(() => vi.advanceTimersByTimeAsync(2000))

    expect(screen.getByTestId('duck-flock')).toBeInTheDocument()
    vi.useRealTimers()
  })

  it('quacks_out_loud_on_cuac', () => {
    render(<Desktop />)

    runInTerminal('cuac')

    expect(playQuack).toHaveBeenCalledOnce()
  })

  it('stays_silent_on_cuac_when_muted', () => {
    render(<Desktop />)
    fireEvent.click(screen.getByRole('button', { name: 'Silenciar sonido' }))

    runInTerminal('cuac')

    expect(playQuack).not.toHaveBeenCalled()
    expect(screen.getByTestId('duck-flock')).toBeInTheDocument()
  })

  it('remembers_the_mute_after_reloading', () => {
    const { unmount } = render(<Desktop />)
    fireEvent.click(screen.getByRole('button', { name: 'Silenciar sonido' }))
    unmount()

    render(<Desktop />)

    expect(screen.getByRole('button', { name: 'Activar sonido' })).toBeInTheDocument()
  })

  it.each([
    ['Ver sus proyectos', 'Proyectos'],
    ['Abrir la terminal', TERMINAL],
    ['Escribirle', 'Contacta conmigo'],
  ])('opens_a_window_from_the_duck_with_%s', (option, windowName) => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)

    fireEvent.click(screen.getByRole('button', { name: option }))

    expect(screen.getByRole('region', { name: windowName })).toBeInTheDocument()
  })

  it('lets_visitors_teach_the_duck_a_phrase', () => {
    render(<Desktop />)

    fireEvent.click(screen.getByRole('button', { name: 'Enséñame una frase' }))

    expect(screen.getByRole('form', { name: 'Nuevo mensaje para Mayleth' })).toBeInTheDocument()
    expect(screen.getByLabelText('Asunto:')).toHaveValue('Frase para el pato')
  })

  it('opens_the_inbox_from_its_icon_after_teaching_the_duck', () => {
    render(<Desktop />)
    fireEvent.click(screen.getByRole('button', { name: 'Enséñame una frase' }))

    fireEvent.click(screen.getByRole('button', { name: 'Contacta conmigo' }))

    expect(screen.queryByRole('form')).not.toBeInTheDocument()
  })

  it('quacks_without_ducks_when_clicking_the_duck', () => {
    render(<Desktop />)

    fireEvent.click(screen.getByRole('button', { name: 'Patito ayudante' }))

    expect(playQuack).toHaveBeenCalledOnce()
    expect(screen.queryByTestId('duck-flock')).not.toBeInTheDocument()
  })

  it('keeps_the_duck_quiet_when_muted', () => {
    render(<Desktop />)
    fireEvent.click(screen.getByRole('button', { name: 'Silenciar sonido' }))

    fireEvent.click(screen.getByRole('button', { name: 'Patito ayudante' }))

    expect(playQuack).not.toHaveBeenCalled()
  })

  it('opens_a_project_sheet_from_the_terminal', async () => {
    vi.useFakeTimers()
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    vi.mocked(fetchProject).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)
    runInTerminal('open peephole')

    await act(() => vi.advanceTimersByTimeAsync(1000))

    expect(screen.getByRole('region', { name: 'Proyectos' })).toBeInTheDocument()
    expect(screen.getByLabelText('Dirección')).toHaveValue('C:\\Proyectos\\peephole')
    expect(fetchProject).toHaveBeenCalledWith('peephole', expect.any(AbortSignal))
    vi.useRealTimers()
  })

  it('opens_the_project_list_from_its_icon_after_opening_a_project', async () => {
    vi.useFakeTimers()
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    vi.mocked(fetchProject).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)
    runInTerminal('open peephole')
    await act(() => vi.advanceTimersByTimeAsync(1000))

    fireEvent.click(screen.getByRole('button', { name: 'Proyectos' }))

    expect(screen.getByLabelText('Dirección')).toHaveValue('C:\\Proyectos\\')
    vi.useRealTimers()
  })
})

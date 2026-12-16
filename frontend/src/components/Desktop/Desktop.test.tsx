import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchProject, fetchProjects } from '../../api/projects.ts'
import { CV_FILES } from '../../content/chat.ts'
import LanguageProvider from '../../i18n/LanguageProvider.tsx'
import { playChatSound } from '../../sound/chat.ts'
import { playQuack } from '../../sound/quack.ts'
import Desktop from './Desktop.tsx'

vi.mock('../../api/projects.ts')
vi.mock('../../sound/chat.ts')
vi.mock('../../sound/quack.ts')

const TERMINAL = 'C:\\WINDOWS\\system32\\cmd.exe - ssh mayleth@portfolio'
const PROMPT = 'C:\\Documents and Settings\\Mayleth>'

const icon = (name: string) => within(screen.getByRole('main')).getAllByRole('button', { name })[0]

const taskbarButton = (name: string) =>
  within(screen.getByRole('group', { name: 'Ventanas abiertas' })).getByRole('button', { name })

function runInTerminal(command: string) {
  fireEvent.click(icon('Símbolo del sistema'))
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

    fireEvent.click(icon('Proyectos'))

    expect(screen.getByRole('region', { name: 'Proyectos' })).toBeInTheDocument()
  })

  it('closes_the_projects_window', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)
    fireEvent.click(icon('Proyectos'))

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(screen.queryByRole('region', { name: 'Proyectos' })).not.toBeInTheDocument()
  })

  it('returns_focus_to_the_icon_after_closing_its_window', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)
    const projectsIcon = icon('Proyectos')
    projectsIcon.focus()
    fireEvent.click(projectsIcon)

    fireEvent.keyDown(screen.getByRole('region', { name: 'Proyectos' }), { key: 'Escape' })

    expect(projectsIcon).toHaveFocus()
  })

  it('opens_the_contact_window_from_its_icon', () => {
    render(<Desktop />)

    fireEvent.click(icon('Contacta conmigo'))

    expect(screen.getByRole('region', { name: 'Contacta conmigo' })).toBeInTheDocument()
  })

  it('keeps_several_windows_open', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)
    fireEvent.click(icon('Proyectos'))

    fireEvent.click(icon('Contacta conmigo'))

    expect(screen.getByRole('region', { name: 'Proyectos' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Contacta conmigo' })).toHaveFocus()
  })

  it('moves_the_focus_to_the_next_window_after_closing_one', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)
    fireEvent.click(icon('Proyectos'))
    fireEvent.click(icon('Contacta conmigo'))

    const contactWindow = screen.getByRole('region', { name: 'Contacta conmigo' })
    fireEvent.click(within(contactWindow).getByRole('button', { name: 'Cerrar' }))

    expect(screen.getByRole('region', { name: 'Proyectos' })).toHaveFocus()
  })

  it('opens_the_terminal_from_its_icon', () => {
    render(<Desktop />)

    fireEvent.click(icon('Símbolo del sistema'))

    expect(screen.getByRole('region', { name: TERMINAL })).toBeInTheDocument()
  })

  it.each(CV_FILES.map(({ label, href }) => [label, href]))(
    'offers_the_%s_for_download_from_the_desktop',
    (label, href) => {
      render(<Desktop />)

      const link = within(screen.getByRole('main')).getAllByRole('link', { name: label })[0]

      expect(link).toHaveAttribute('href', href)
      expect(link).toHaveAttribute('download')
    },
  )

  it('opens_maychat_from_its_icon', () => {
    render(<Desktop />)

    fireEvent.click(icon('MayChat'))

    expect(screen.getByRole('region', { name: 'MayChat' })).toBeInTheDocument()
  })

  it('opens_the_contact_window_from_maychat', () => {
    render(<Desktop />)
    fireEvent.click(icon('MayChat'))

    fireEvent.click(screen.getByRole('button', { name: '¿Hablamos?' }))
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Contacta conmigo' }))

    expect(screen.getByRole('region', { name: 'Contacta conmigo' })).toHaveFocus()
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

    fireEvent.click(icon('Contacta conmigo'))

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

    fireEvent.click(icon('Proyectos'))

    expect(screen.getByLabelText('Dirección')).toHaveValue('C:\\Proyectos\\')
    vi.useRealTimers()
  })

  it('lists_the_open_windows_in_the_taskbar', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)
    fireEvent.click(icon('Proyectos'))
    fireEvent.click(icon('Contacta conmigo'))

    expect(taskbarButton('Proyectos')).toHaveAttribute('aria-pressed', 'false')
    expect(taskbarButton('Contacta conmigo')).toHaveAttribute('aria-pressed', 'true')
  })

  it('brings_a_window_to_the_front_when_it_is_pressed', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)
    fireEvent.click(icon('Proyectos'))
    fireEvent.click(icon('Contacta conmigo'))

    fireEvent.pointerDown(screen.getByRole('region', { name: 'Proyectos' }))

    expect(taskbarButton('Proyectos')).toHaveAttribute('aria-pressed', 'true')
  })

  it('minimizes_a_window_and_keeps_its_taskbar_button', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)
    fireEvent.click(icon('Proyectos'))

    fireEvent.click(screen.getByRole('button', { name: 'Minimizar' }))

    expect(screen.queryByRole('region', { name: 'Proyectos' })).not.toBeInTheDocument()
    expect(taskbarButton('Proyectos')).toHaveAttribute('aria-pressed', 'false')
  })

  it('restores_a_minimized_window_from_the_taskbar', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)
    fireEvent.click(icon('Proyectos'))
    fireEvent.click(screen.getByRole('button', { name: 'Minimizar' }))

    fireEvent.click(taskbarButton('Proyectos'))

    expect(screen.getByRole('region', { name: 'Proyectos' })).toHaveFocus()
  })

  it('minimizes_the_active_window_from_the_taskbar', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)
    fireEvent.click(icon('Proyectos'))

    fireEvent.click(taskbarButton('Proyectos'))

    expect(screen.queryByRole('region', { name: 'Proyectos' })).not.toBeInTheDocument()
  })

  it('keeps_a_minimized_terminal_history', () => {
    render(<Desktop />)
    runInTerminal('help')
    fireEvent.click(screen.getByRole('button', { name: 'Minimizar' }))

    fireEvent.click(taskbarButton(TERMINAL))

    expect(screen.getByText(`${PROMPT}help`)).toBeInTheDocument()
  })

  it('shows_the_desktop_in_english', () => {
    localStorage.setItem('maylethos:language', 'en')

    render(
      <LanguageProvider>
        <Desktop />
      </LanguageProvider>,
    )

    expect(icon('Projects')).toBeInTheDocument()
    expect(icon('Contact me')).toBeInTheDocument()
    expect(icon('Command Prompt')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Duck helper' })).toBeInTheDocument()
  })

  it('translates_the_desktop_and_reloads_the_projects_when_switching_language', () => {
    localStorage.setItem('maylethos:language', 'es')
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(
      <LanguageProvider>
        <Desktop />
      </LanguageProvider>,
    )
    fireEvent.click(icon('Proyectos'))

    fireEvent.click(screen.getByRole('button', { name: /Cambiar a inglés/ }))

    expect(screen.getByRole('region', { name: 'Projects' })).toBeInTheDocument()
    expect(screen.getByLabelText('Address')).toHaveValue('C:\\Projects\\')
    expect(fetchProjects).toHaveBeenCalledTimes(2)
  })

  it('keeps_maychat_quiet_when_muted', () => {
    render(<Desktop />)
    fireEvent.click(screen.getByRole('button', { name: 'Silenciar sonido' }))
    fireEvent.click(icon('MayChat'))

    fireEvent.click(screen.getByRole('button', { name: '¿Hablamos?' }))

    expect(playChatSound).not.toHaveBeenCalled()
  })

  it('opens_bugsweeper_from_its_icon', () => {
    render(<Desktop />)

    fireEvent.click(icon('Buscabugs'))

    expect(screen.getByRole('region', { name: 'Buscabugs' })).toBeInTheDocument()
  })

  it('opens_bugsweeper_from_the_maychat_bomb', () => {
    render(<Desktop />)
    fireEvent.click(icon('MayChat'))

    fireEvent.click(screen.getByRole('button', { name: 'bomba' }))
    fireEvent.click(screen.getByRole('button', { name: 'Jugar al Buscabugs' }))

    expect(screen.getByRole('region', { name: 'Buscabugs' })).toHaveFocus()
  })

  it('opens_the_bugsweeper_ranking_in_its_own_window', () => {
    render(<Desktop />)
    fireEvent.click(icon('Buscabugs'))

    fireEvent.click(screen.getByRole('button', { name: 'Ranking' }))

    expect(screen.getByRole('region', { name: 'Ranking de Buscabugs' })).toHaveFocus()
    expect(screen.getByRole('region', { name: 'Buscabugs' })).toBeInTheDocument()
  })
})

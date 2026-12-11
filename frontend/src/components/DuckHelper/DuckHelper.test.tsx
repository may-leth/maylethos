import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { pickJoke } from '../../content/jokes.ts'
import DuckHelper from './DuckHelper.tsx'

vi.mock('../../content/jokes.ts')

const SEEN_KEY = 'maylethos:duck-seen'
const MENU = '¡Cuac! ¿Qué te enseño?'

function renderDuck() {
  const props = {
    onOpenProjects: vi.fn(),
    onOpenTerminal: vi.fn(),
    onOpenContact: vi.fn(),
    onTeach: vi.fn(),
    onQuack: vi.fn(),
  }
  render(<DuckHelper hideOnSmallScreens={false} {...props} />)
  return props
}

const duck = () => screen.getByRole('button', { name: 'Patito ayudante' })

function choose(option: string) {
  fireEvent.click(screen.getByRole('button', { name: option }))
}

describe('DuckHelper', () => {
  afterEach(() => {
    vi.resetAllMocks()
    localStorage.clear()
  })

  it('opens_with_the_menu_on_the_first_visit', () => {
    renderDuck()

    expect(screen.getByText(MENU)).toBeInTheDocument()
    expect(duck()).toHaveAttribute('aria-expanded', 'true')
  })

  it('remembers_that_it_introduced_itself', () => {
    renderDuck()

    expect(localStorage.getItem(SEEN_KEY)).toBe('true')
  })

  it('stays_closed_after_the_first_visit', () => {
    localStorage.setItem(SEEN_KEY, 'true')

    renderDuck()

    expect(screen.queryByText(MENU)).not.toBeInTheDocument()
    expect(duck()).toHaveAttribute('aria-expanded', 'false')
  })

  it.each([
    ['Ver sus proyectos', 'onOpenProjects', 'Abriendo Proyectos... Pulsa uno y te lo cuento todo.'],
    [
      'Abrir la terminal',
      'onOpenTerminal',
      'Prueba a escribir: sudo contratar-mayleth. Funciona, te lo prometo.',
    ],
    [
      'Escribirle',
      'onOpenContact',
      'Abriendo Contacta conmigo. Mayleth contesta rápido, palabra de pato.',
    ],
    [
      'Enséñame una frase',
      'onTeach',
      '¡Cuac! Escríbela y se la paso a Mayleth. Si le gusta, la aprendo.',
    ],
  ] as const)('answers_%s_and_opens_its_window', (option, callback, text) => {
    const props = renderDuck()

    choose(option)

    expect(props[callback]).toHaveBeenCalledOnce()
    expect(screen.getByText(text)).toBeInTheDocument()
  })

  it('goes_back_to_the_menu', () => {
    renderDuck()
    choose('Ver sus proyectos')

    choose('‹ Más opciones')

    expect(screen.getByText(MENU)).toBeInTheDocument()
  })

  it('tells_a_joke_and_another_one', () => {
    vi.mocked(pickJoke).mockReturnValueOnce('Primer chiste').mockReturnValueOnce('Segundo chiste')
    renderDuck()

    choose('Cuéntame algo')
    expect(screen.getByText('Primer chiste')).toBeInTheDocument()

    choose('Otra')
    expect(screen.getByText('Segundo chiste')).toBeInTheDocument()
  })

  it('offers_another_joke_only_after_a_joke', () => {
    renderDuck()

    choose('Ver sus proyectos')

    expect(screen.queryByRole('button', { name: 'Otra' })).not.toBeInTheDocument()
  })

  it('says_goodbye_without_more_buttons', () => {
    renderDuck()

    choose('Ahora no')

    expect(
      screen.getByText('Vale, me quedo aquí flotando. Si me necesitas, haz clic en mí.'),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('button')).toEqual([duck()])
  })

  it('quacks_and_closes_the_bubble_when_clicked', () => {
    const props = renderDuck()

    fireEvent.click(duck())

    expect(props.onQuack).toHaveBeenCalledOnce()
    expect(screen.queryByText(MENU)).not.toBeInTheDocument()
    expect(duck()).toHaveAttribute('aria-expanded', 'false')
  })

  it('reopens_on_the_menu', () => {
    renderDuck()
    choose('Ahora no')
    fireEvent.click(duck())

    fireEvent.click(duck())

    expect(screen.getByText(MENU)).toBeInTheDocument()
  })
})

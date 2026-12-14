import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { setApiLanguage } from '../api/request.ts'
import { useLanguage } from './LanguageContext.ts'
import LanguageProvider from './LanguageProvider.tsx'

vi.mock('../api/request.ts')

function LanguageSwitch() {
  const { language, toggleLanguage } = useLanguage()
  return (
    <button type="button" onClick={toggleLanguage}>
      {language}
    </button>
  )
}

function renderProvider() {
  render(
    <LanguageProvider>
      <LanguageSwitch />
    </LanguageProvider>,
  )
}

describe('LanguageProvider', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it.each([
    ['es-ES', 'es'],
    ['en-GB', 'en'],
    ['fr-FR', 'es'],
  ])('starts_with_%s_browsers_in_%s', (browserLanguage, language) => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue(browserLanguage)

    renderProvider()

    expect(screen.getByRole('button')).toHaveTextContent(language)
    expect(document.documentElement.lang).toBe(language)
    expect(setApiLanguage).toHaveBeenCalledWith(language)
  })

  it('switches_the_language', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES')
    renderProvider()

    fireEvent.click(screen.getByRole('button'))

    expect(screen.getByRole('button')).toHaveTextContent('en')
    expect(document.documentElement.lang).toBe('en')
    expect(setApiLanguage).toHaveBeenLastCalledWith('en')
  })

  it('remembers_the_language_after_reloading', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES')
    renderProvider()
    fireEvent.click(screen.getByRole('button'))

    renderProvider()

    expect(screen.getAllByRole('button')[1]).toHaveTextContent('en')
  })

  it('switches_back_to_spanish', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-GB')
    renderProvider()

    fireEvent.click(screen.getByRole('button'))

    expect(screen.getByRole('button')).toHaveTextContent('es')
  })
})

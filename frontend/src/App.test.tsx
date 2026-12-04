import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App.tsx'

vi.mock('./api/wakeUpApi.ts', () => ({
  wakeUpApi: vi.fn(() => new Promise(() => {})),
}))

describe('App', () => {
  it('shows_the_boot_screen_first', () => {
    render(<App />)

    expect(screen.getByRole('progressbar', { name: 'Iniciando MaylethOS XP' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'MaylethOS XP' })).not.toBeInTheDocument()
  })

  it('shows_the_desktop_after_booting', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Entrar sin esperar' }))

    expect(screen.getByRole('heading', { name: 'MaylethOS XP' })).toBeInTheDocument()
  })
})

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App.tsx'

describe('App', () => {
  it('renders_the_desktop_title', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'MaylethOS XP' })).toBeInTheDocument()
  })
})

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Emoticon, { type EmoticonName } from './Emoticon.tsx'

describe('Emoticon', () => {
  it.each<[EmoticonName, string]>([
    ['mailbox', 'buzón'],
    ['smile', 'sonrisa'],
    ['wink', 'guiño'],
    ['heart', 'corazón'],
    ['duck', 'pato'],
    ['bomb', 'bomba'],
  ])('shows_the_%s_emoticon_with_its_name', (name, label) => {
    render(<Emoticon name={name} />)

    expect(screen.getByRole('img', { name: label })).toBeInTheDocument()
  })
})

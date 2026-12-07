import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Mailbox from './Mailbox.tsx'

const WELCOME = /Tienes 1 mensaje nuevo/

const actions = () => within(screen.getByRole('group', { name: 'Acciones' }))
const folders = () => within(screen.getByRole('navigation', { name: 'Carpetas' }))

describe('Mailbox', () => {
  it('opens_on_the_inbox_with_an_unread_welcome_message', () => {
    render(<Mailbox />)

    expect(folders().getByRole('button', { name: 'Bandeja de entrada (1)' })).toHaveAttribute(
      'aria-current',
      'true',
    )
    expect(screen.getByRole('button', { name: WELCOME })).toBeInTheDocument()
  })

  it('reads_the_welcome_message_with_its_emoticons', () => {
    render(<Mailbox />)

    fireEvent.click(screen.getByRole('button', { name: WELCOME }))

    expect(screen.getByRole('heading', { name: WELCOME })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'buzón' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'sonrisa' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'pato' })).toBeInTheDocument()
  })

  it('marks_the_welcome_message_as_read', () => {
    render(<Mailbox />)
    fireEvent.click(screen.getByRole('button', { name: WELCOME }))

    fireEvent.click(folders().getByRole('button', { name: 'Bandeja de entrada' }))

    expect(screen.getByRole('button', { name: WELCOME })).toBeInTheDocument()
    expect(
      folders().queryByRole('button', { name: 'Bandeja de entrada (1)' }),
    ).not.toBeInTheDocument()
  })

  it('composes_a_new_message', () => {
    render(<Mailbox />)

    fireEvent.click(actions().getByRole('button', { name: 'Redactar' }))

    expect(screen.getByRole('form', { name: 'Nuevo mensaje para Mayleth' })).toBeInTheDocument()
    expect(folders().getByRole('button', { name: 'Bandeja de entrada (1)' })).toHaveAttribute(
      'aria-current',
      'false',
    )
  })

  it('goes_back_to_the_inbox_from_the_toolbar', () => {
    render(<Mailbox />)
    fireEvent.click(actions().getByRole('button', { name: 'Redactar' }))

    fireEvent.click(actions().getByRole('button', { name: 'Bandeja de entrada' }))

    expect(screen.getByRole('button', { name: WELCOME })).toBeInTheDocument()
  })

  it('goes_back_to_the_inbox_when_discarding', () => {
    render(<Mailbox />)
    fireEvent.click(actions().getByRole('button', { name: 'Redactar' }))

    fireEvent.click(screen.getByRole('button', { name: 'Descartar' }))

    expect(screen.getByRole('button', { name: WELCOME })).toBeInTheDocument()
  })
})

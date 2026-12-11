import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTACT_EMAIL } from '../../content/chat.ts'
import { JOKES } from '../../content/jokes.ts'
import MayChat from './MayChat.tsx'

const contact = (name: RegExp) => screen.getByRole('button', { name })

const reply = (name: string) =>
  within(screen.getByRole('group', { name: 'Respuestas rápidas' })).getByRole('button', { name })

describe('MayChat', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('greets_the_visitor_with_the_welcome_messages', () => {
    render(<MayChat onOpenContact={vi.fn()} />)

    expect(
      screen.getByText(
        'holaaa!! bienvenid@ a mi portfolio ✨ soy Mayleth, desarrolladora backend con Java',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'guiño' })).toBeInTheDocument()
  })

  it('offers_the_general_replies_until_a_contact_is_chosen', () => {
    render(<MayChat onOpenContact={vi.fn()} />)

    expect(reply('¿Quién eres?')).toBeInTheDocument()
    expect(reply('¿Hablamos?')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Conversación con Mayleth' })).toBeInTheDocument()
  })

  it('answers_a_question_as_mayleth', () => {
    render(<MayChat onOpenContact={vi.fn()} />)

    fireEvent.click(reply('¿Quién eres?'))

    expect(screen.getByText('Tú dice:')).toBeInTheDocument()
    expect(screen.getByText('¿quién eres?')).toBeInTheDocument()
    expect(screen.getByText(/destapaba las CPU/)).toBeInTheDocument()
  })

  it('greets_and_changes_the_replies_when_choosing_a_contact', () => {
    render(<MayChat onOpenContact={vi.fn()} />)

    fireEvent.click(contact(/reclutador/))

    expect(contact(/reclutador/)).toHaveAttribute('aria-pressed', 'true')
    expect(contact(/dev curioso/)).toHaveAttribute('aria-pressed', 'false')
    expect(
      screen.getByRole('heading', { name: 'Conversación con Mayleth · modo reclutador/a' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/gracias por pasarte/)).toBeInTheDocument()
    expect(reply('¿Por qué Java?')).toBeInTheDocument()
  })

  it('does_not_repeat_the_greeting_when_choosing_the_same_contact', () => {
    render(<MayChat onOpenContact={vi.fn()} />)
    fireEvent.click(contact(/dev curioso/))

    fireEvent.click(contact(/dev curioso/))

    expect(screen.getAllByText(/otra persona dev/)).toHaveLength(1)
  })

  it('lets_the_duck_answer_its_own_questions', () => {
    render(<MayChat onOpenContact={vi.fn()} />)
    fireEvent.click(contact(/El pato/))

    fireEvent.click(reply('¿Quién eres?'))

    expect(screen.getAllByText('El pato dice:')).toHaveLength(2)
    expect(screen.getByText(/pendientes de la suerte/)).toBeInTheDocument()
  })

  it('lets_the_duck_tell_a_joke', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    render(<MayChat onOpenContact={vi.fn()} />)
    fireEvent.click(contact(/El pato/))

    fireEvent.click(reply('Cuéntame algo'))

    expect(screen.getByText(JOKES[0])).toBeInTheDocument()
  })

  it('hides_the_email_until_the_visitor_wants_to_talk', () => {
    render(<MayChat onOpenContact={vi.fn()} />)

    expect(screen.queryByRole('link', { name: CONTACT_EMAIL })).not.toBeInTheDocument()
  })

  it('shows_the_email_when_the_visitor_wants_to_talk', () => {
    render(<MayChat onOpenContact={vi.fn()} />)

    fireEvent.click(reply('¿Hablamos?'))

    expect(screen.getByRole('link', { name: CONTACT_EMAIL })).toHaveAttribute(
      'href',
      `mailto:${CONTACT_EMAIL}`,
    )
  })

  it('opens_the_contact_window_from_the_conversation', () => {
    const onOpenContact = vi.fn()
    render(<MayChat onOpenContact={onOpenContact} />)
    fireEvent.click(reply('¿Hablamos?'))

    fireEvent.click(screen.getByRole('button', { name: 'Abrir Contacta conmigo' }))

    expect(onOpenContact).toHaveBeenCalledOnce()
  })
})

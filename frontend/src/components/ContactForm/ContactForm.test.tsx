import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { sendContactMessage } from '../../api/contact.ts'
import LanguageProvider from '../../i18n/LanguageProvider.tsx'
import ContactForm from './ContactForm.tsx'

vi.mock('../../api/contact.ts')

function fillAndSend() {
  fireEvent.change(screen.getByLabelText('Tu nombre:'), { target: { value: 'Ada' } })
  fireEvent.change(screen.getByLabelText('De: tu email'), { target: { value: 'ada@example.com' } })
  fireEvent.change(screen.getByLabelText('Asunto:'), { target: { value: 'Hola' } })
  fireEvent.change(screen.getByLabelText('Mensaje'), {
    target: { value: 'Me ha encantado tu portfolio.' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Enviar' }))
}

describe('ContactForm', () => {
  afterEach(() => {
    vi.resetAllMocks()
  })

  it('sends_the_message_and_reports_it', async () => {
    vi.mocked(sendContactMessage).mockResolvedValue({ status: 'sent' })
    const onSent = vi.fn()
    render(<ContactForm onSent={onSent} onDiscard={vi.fn()} />)

    fillAndSend()

    await vi.waitFor(() =>
      expect(onSent).toHaveBeenCalledWith({
        name: 'Ada',
        email: 'ada@example.com',
        subject: 'Hola',
        message: 'Me ha encantado tu portfolio.',
      }),
    )
    expect(sendContactMessage).toHaveBeenCalledWith({
      name: 'Ada',
      email: 'ada@example.com',
      subject: 'Hola',
      message: 'Me ha encantado tu portfolio.',
      website: '',
    })
  })

  it('does_not_send_an_incomplete_form', () => {
    render(<ContactForm onSent={vi.fn()} onDiscard={vi.fn()} />)

    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }))

    expect(sendContactMessage).not.toHaveBeenCalled()
  })

  it('disables_the_button_while_sending', () => {
    vi.mocked(sendContactMessage).mockReturnValue(new Promise(() => {}))
    render(<ContactForm onSent={vi.fn()} onDiscard={vi.fn()} />)

    fillAndSend()

    expect(screen.getByRole('button', { name: 'Enviando…' })).toBeDisabled()
  })

  it('tells_when_to_write_again_after_too_many_messages', async () => {
    vi.mocked(sendContactMessage).mockResolvedValue({
      status: 'rate-limited',
      retryAfterSeconds: 2700,
    })
    render(<ContactForm onSent={vi.fn()} onDiscard={vi.fn()} />)

    fillAndSend()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Podrás volver a escribir en 45 minutos.',
    )
  })

  it('uses_singular_for_one_minute', async () => {
    vi.mocked(sendContactMessage).mockResolvedValue({
      status: 'rate-limited',
      retryAfterSeconds: 30,
    })
    render(<ContactForm onSent={vi.fn()} onDiscard={vi.fn()} />)

    fillAndSend()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Podrás volver a escribir en 1 minuto.',
    )
  })

  it('keeps_the_message_after_an_error', async () => {
    vi.mocked(sendContactMessage).mockRejectedValue(new Error('API responded with 500'))
    render(<ContactForm onSent={vi.fn()} onDiscard={vi.fn()} />)

    fillAndSend()

    expect(await screen.findByRole('alert')).toHaveTextContent('No se ha podido enviar el mensaje')
    expect(screen.getByLabelText('Mensaje')).toHaveValue('Me ha encantado tu portfolio.')
    expect(screen.getByRole('button', { name: 'Enviar' })).toBeEnabled()
  })

  it('hides_the_trap_field_from_people', () => {
    render(<ContactForm onSent={vi.fn()} onDiscard={vi.fn()} />)

    const trap = screen.getByLabelText('Deja este campo vacío')

    expect(trap.closest('[aria-hidden="true"]')).not.toBeNull()
    expect(trap).toHaveAttribute('tabindex', '-1')
  })

  it('discards_the_draft', () => {
    const onDiscard = vi.fn()
    render(<ContactForm onSent={vi.fn()} onDiscard={onDiscard} />)

    fireEvent.click(screen.getByRole('button', { name: 'Descartar' }))

    expect(onDiscard).toHaveBeenCalledOnce()
  })

  it('tells_when_to_write_again_in_english', async () => {
    localStorage.setItem('maylethos:language', 'en')
    vi.mocked(sendContactMessage).mockResolvedValue({
      status: 'rate-limited',
      retryAfterSeconds: 2700,
    })
    render(
      <LanguageProvider>
        <ContactForm onSent={vi.fn()} onDiscard={vi.fn()} />
      </LanguageProvider>,
    )

    fireEvent.change(screen.getByLabelText('Your name:'), { target: { value: 'Ada' } })
    fireEvent.change(screen.getByLabelText('From: your email'), {
      target: { value: 'ada@example.com' },
    })
    fireEvent.change(screen.getByLabelText('Message'), {
      target: { value: 'I loved your portfolio.' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('You can write again in 45 minutes.')
    localStorage.clear()
  })
})

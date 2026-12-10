import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { sendContactMessage } from '../../api/contact.ts'
import Mailbox from './Mailbox.tsx'

vi.mock('../../api/contact.ts')

const WELCOME = /Tienes 1 mensaje nuevo/

const actions = () => within(screen.getByRole('group', { name: 'Acciones' }))
const folders = () => within(screen.getByRole('navigation', { name: 'Carpetas' }))

function sendMessage(subject: string) {
  fireEvent.click(actions().getByRole('button', { name: 'Redactar' }))
  fireEvent.change(screen.getByLabelText('Tu nombre:'), { target: { value: 'Ada' } })
  fireEvent.change(screen.getByLabelText('De: tu email'), {
    target: { value: 'ada@example.com' },
  })
  fireEvent.change(screen.getByLabelText('Asunto:'), { target: { value: subject } })
  fireEvent.change(screen.getByLabelText('Mensaje'), {
    target: { value: 'Me ha encantado tu portfolio.' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Enviar' }))
}

describe('Mailbox', () => {
  afterEach(() => {
    vi.resetAllMocks()
  })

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

  it('shows_an_empty_sent_folder', () => {
    render(<Mailbox />)

    fireEvent.click(folders().getByRole('button', { name: 'Enviados' }))

    expect(screen.getByText('Aún no has enviado ningún mensaje.')).toBeInTheDocument()
    expect(folders().getByRole('button', { name: 'Enviados' })).toHaveAttribute(
      'aria-current',
      'true',
    )
  })

  it('lists_a_sent_message_and_confirms_it', async () => {
    vi.mocked(sendContactMessage).mockResolvedValue({ status: 'sent' })
    render(<Mailbox />)

    sendMessage('Una oferta')

    expect(await screen.findByRole('status')).toHaveTextContent('Mensaje enviado.')
    expect(screen.getByRole('listitem')).toHaveTextContent('Para: MaylethUna ofertaEnviado')
  })

  it('uses_a_placeholder_for_messages_without_subject', async () => {
    vi.mocked(sendContactMessage).mockResolvedValue({ status: 'sent' })
    render(<Mailbox />)

    sendMessage('')

    expect(await screen.findByText('(sin asunto)')).toBeInTheDocument()
  })

  it('keeps_sent_messages_without_the_confirmation_when_coming_back', async () => {
    vi.mocked(sendContactMessage).mockResolvedValue({ status: 'sent' })
    render(<Mailbox />)
    sendMessage('Una oferta')
    await screen.findByRole('status')
    fireEvent.click(actions().getByRole('button', { name: 'Bandeja de entrada' }))

    fireEvent.click(actions().getByRole('button', { name: 'Enviados' }))

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.getByText('Una oferta')).toBeInTheDocument()
  })

  it('opens_a_sent_message', async () => {
    vi.mocked(sendContactMessage).mockResolvedValue({ status: 'sent' })
    render(<Mailbox />)
    sendMessage('Una oferta')
    await screen.findByRole('status')

    fireEvent.click(screen.getByRole('button', { name: /Una oferta/ }))

    const message = screen.getByRole('article')
    expect(within(message).getByRole('heading', { name: 'Asunto: Una oferta' })).toBeInTheDocument()
    expect(message).toHaveTextContent('De: Ada <ada@example.com>')
    expect(message).toHaveTextContent('Para: Mayleth')
    expect(message).toHaveTextContent('Me ha encantado tu portfolio.')
    expect(folders().getByRole('button', { name: 'Enviados' })).toHaveAttribute(
      'aria-current',
      'true',
    )
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('goes_back_to_the_sent_list_from_a_message', async () => {
    vi.mocked(sendContactMessage).mockResolvedValue({ status: 'sent' })
    render(<Mailbox />)
    sendMessage('Una oferta')
    await screen.findByRole('status')
    fireEvent.click(screen.getByRole('button', { name: /Una oferta/ }))

    fireEvent.click(folders().getByRole('button', { name: 'Enviados' }))

    expect(screen.queryByRole('article')).not.toBeInTheDocument()
    expect(screen.getByRole('listitem')).toHaveTextContent('Una oferta')
  })
})

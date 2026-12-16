import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { sendBuzz } from '../../api/buzz.ts'
import { CHAT, CONTACT_EMAIL, CV_FILES } from '../../content/chat.ts'
import { JOKES } from '../../content/jokes.ts'
import LanguageProvider from '../../i18n/LanguageProvider.tsx'
import MayChat from './MayChat.tsx'

vi.mock('../../api/buzz.ts')

const contact = (name: RegExp) => screen.getByRole('button', { name })

const reply = (name: string) =>
  within(screen.getByRole('group', { name: 'Respuestas rápidas' })).getByRole('button', { name })

const emoticon = (name: string) =>
  within(screen.getByRole('group', { name: 'Enviar un emoticono' })).getByRole('button', { name })

describe('MayChat', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('greets_the_visitor_with_the_welcome_messages', () => {
    render(<MayChat onOpenContact={vi.fn()} />)

    expect(
      screen.getByText(
        'holaaa!! bienvenid@ a mi portfolio ✨ soy Mayleth, desarrolladora backend con Java',
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/O mándame un zumbido/).querySelector('[aria-label="guiño"]'),
    ).toBeInTheDocument()
  })

  it('shows_the_avatar_of_whoever_writes', () => {
    render(<MayChat onOpenContact={vi.fn()} />)
    fireEvent.click(contact(/El pato/))
    fireEvent.click(reply('¿Quién eres?'))

    const [duckGreeting, question] = screen.getAllByRole('listitem').slice(-3)

    expect(duckGreeting.querySelector('svg')).toBeInTheDocument()
    expect(question.querySelector('img, svg')).not.toBeInTheDocument()
  })

  it('shows_mayleths_photo_next_to_her_messages', () => {
    render(<MayChat onOpenContact={vi.fn()} />)

    const welcome = screen.getByText(/holaaa!!/).closest('li')!

    expect(welcome.querySelector('img')).toBeInTheDocument()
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
    expect(contact(/Soy dev/)).toHaveAttribute('aria-pressed', 'false')
    expect(
      screen.getByRole('heading', { name: 'Conversación con Mayleth · modo reclutador/a' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/gracias por pasarte/)).toBeInTheDocument()
    expect(reply('¿Por qué Java?')).toBeInTheDocument()
  })

  it('does_not_repeat_the_greeting_when_choosing_the_same_contact', () => {
    render(<MayChat onOpenContact={vi.fn()} />)
    fireEvent.click(contact(/Soy dev/))

    fireEvent.click(contact(/Soy dev/))

    expect(screen.getAllByText(/otra persona dev/)).toHaveLength(1)
  })

  it('keeps_each_contact_in_its_own_conversation', () => {
    render(<MayChat onOpenContact={vi.fn()} />)
    fireEvent.click(contact(/reclutador/))
    fireEvent.click(reply('¿Por qué Java?'))

    fireEvent.click(contact(/Soy dev/))

    expect(screen.getByText(/otra persona dev/)).toBeInTheDocument()
    expect(screen.queryByText(/es verboso/)).not.toBeInTheDocument()
    expect(screen.queryByText(/holaaa!!/)).not.toBeInTheDocument()
  })

  it('keeps_the_conversation_when_returning_to_a_contact', () => {
    render(<MayChat onOpenContact={vi.fn()} />)
    fireEvent.click(contact(/reclutador/))
    fireEvent.click(reply('¿Por qué Java?'))
    fireEvent.click(contact(/Soy dev/))

    fireEvent.click(contact(/reclutador/))

    expect(screen.getAllByText(/gracias por pasarte/)).toHaveLength(1)
    expect(screen.getByText(/es verboso/)).toBeInTheDocument()
  })

  it('tells_how_she_works_in_a_team', () => {
    render(<MayChat onOpenContact={vi.fn()} />)
    fireEvent.click(contact(/reclutador/))

    fireEvent.click(reply('¿Cómo trabajas en equipo?'))

    expect(screen.getByText(/cada persona elige dónde ayudar/)).toBeInTheDocument()
  })

  it('keeps_the_dev_questions_short', () => {
    render(<MayChat onOpenContact={vi.fn()} />)

    fireEvent.click(contact(/Soy dev/))

    expect(screen.queryByRole('button', { name: '¿Algún secreto?' })).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: '¿Qué te gusta del backend?' }),
    ).not.toBeInTheDocument()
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

    expect(screen.getByText(JOKES.es[0])).toBeInTheDocument()
  })

  it.each(CV_FILES.map(({ label, href }) => [label, href]))(
    'offers_the_%s_for_download',
    (label, href) => {
      render(<MayChat onOpenContact={vi.fn()} />)

      const link = screen.getByRole('link', { name: label })

      expect(link).toHaveAttribute('href', href)
      expect(link).toHaveAttribute('download')
    },
  )

  it('points_recruiters_to_the_cv', () => {
    render(<MayChat onOpenContact={vi.fn()} />)
    fireEvent.click(contact(/reclutador/))

    fireEvent.click(reply('¿Me pasas tu CV?'))

    expect(screen.getByText(/«CV en español» o «CV in English»/)).toBeInTheDocument()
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

  it('plays_the_message_sound_when_someone_answers', () => {
    const onSound = vi.fn()
    render(<MayChat onOpenContact={vi.fn()} onSound={onSound} />)

    fireEvent.click(contact(/reclutador/))
    fireEvent.click(reply('¿Por qué Java?'))

    expect(onSound.mock.calls).toEqual([['message'], ['message']])
  })

  it.each([
    ['sonrisa', 'pling', 'jajaja'],
    ['guiño', 'pling', /pillando el rollo/],
    ['corazón', 'heartbeat', /así late Document Heartbeat/],
    ['bomba', 'boom', /te atreves con el Buscabugs/],
  ])('answers_the_%s_emoticon_with_its_sound', (name, sound, answer) => {
    const onSound = vi.fn()
    render(<MayChat onOpenContact={vi.fn()} onSound={onSound} />)

    fireEvent.click(emoticon(name))

    expect(onSound).toHaveBeenCalledExactlyOnceWith(sound)
    expect(screen.getByText(answer)).toBeInTheDocument()
  })

  it('quacks_with_the_duck_emoticon', () => {
    const onQuack = vi.fn()
    render(<MayChat onOpenContact={vi.fn()} onQuack={onQuack} />)

    fireEvent.click(emoticon('pato'))

    expect(onQuack).toHaveBeenCalledOnce()
    expect(screen.getByText(/ese es mi favorito/)).toBeInTheDocument()
  })

  it('makes_the_heart_beat_for_a_while', async () => {
    vi.useFakeTimers()
    render(<MayChat onOpenContact={vi.fn()} />)

    fireEvent.click(emoticon('corazón'))

    expect(screen.getByText('Así late Document Heartbeat')).toBeInTheDocument()
    await act(() => vi.advanceTimersByTimeAsync(2600))
    expect(screen.queryByText('Así late Document Heartbeat')).not.toBeInTheDocument()
  })

  it.each([
    ['sent', CHAT.es.buzzNotices.sent],
    ['rate-limited', CHAT.es.buzzNotices['rate-limited']],
  ] as const)('tells_the_visitor_when_the_buzz_is_%s', async (result, notice) => {
    vi.mocked(sendBuzz).mockResolvedValue(result)
    const onSound = vi.fn()
    render(<MayChat onOpenContact={vi.fn()} onSound={onSound} />)

    fireEvent.click(screen.getByRole('button', { name: 'Enviar un zumbido' }))

    expect(onSound).toHaveBeenCalledExactlyOnceWith('buzz')
    expect(await screen.findByText(notice)).toBeInTheDocument()
  })

  it('tells_the_visitor_when_the_buzz_fails', async () => {
    vi.mocked(sendBuzz).mockRejectedValue(new Error('offline'))
    render(<MayChat onOpenContact={vi.fn()} />)

    fireEvent.click(screen.getByRole('button', { name: 'Enviar un zumbido' }))

    expect(await screen.findByText(CHAT.es.buzzNotices.failed)).toBeInTheDocument()
  })

  it('chats_in_english', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    localStorage.setItem('maylethos:language', 'en')
    render(
      <LanguageProvider>
        <MayChat onOpenContact={vi.fn()} />
      </LanguageProvider>,
    )
    expect(screen.getByText(/welcome to my portfolio/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /I’m a recruiter/ })).toBeInTheDocument()

    fireEvent.click(contact(/The duck/))
    fireEvent.click(screen.getByRole('button', { name: 'Tell me something' }))

    expect(screen.getAllByText('The duck says:')).toHaveLength(2)
    expect(screen.getByText(JOKES.en[0])).toBeInTheDocument()
    localStorage.clear()
  })

  it('offers_to_talk_in_english', () => {
    localStorage.setItem('maylethos:language', 'en')
    render(
      <LanguageProvider>
        <MayChat onOpenContact={vi.fn()} />
      </LanguageProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Shall we talk?' }))

    expect(screen.getByText(/whatever works best for you/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open Contact me' })).toBeInTheDocument()
    localStorage.clear()
  })

  it('invites_to_play_bugsweeper_after_the_bomb', () => {
    const onOpenBugsweeper = vi.fn()
    render(<MayChat onOpenContact={vi.fn()} onOpenBugsweeper={onOpenBugsweeper} />)

    fireEvent.click(emoticon('bomba'))
    fireEvent.click(screen.getByRole('button', { name: 'Jugar al Buscabugs' }))

    expect(onOpenBugsweeper).toHaveBeenCalledOnce()
  })
})

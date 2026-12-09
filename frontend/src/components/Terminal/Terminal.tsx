import { type KeyboardEvent, useEffect, useEffectEvent, useId, useRef, useState } from 'react'
import { runCommand, suggest } from './commands.ts'
import styles from './Terminal.module.css'

const PROMPT = 'C:\\Documents and Settings\\Mayleth>'
const MAX_ENTRIES = 12
const MAX_SUGGESTIONS = 5
const OPEN_CONTACT_DELAY_MS = 1000

type Entry = {
  id: number
  command: string
  output: string[]
}

type TerminalProps = {
  onOpenContact: () => void
}

function Terminal({ onOpenContact }: TerminalProps) {
  const [entries, setEntries] = useState<Entry[]>([])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState<number | null>(null)
  const [contactRequested, setContactRequested] = useState(false)
  const nextId = useRef(0)
  const inputId = useId()
  const suggestionsId = useId()
  const openContact = useEffectEvent(onOpenContact)

  useEffect(() => {
    if (!contactRequested) {
      return
    }
    const timeoutId = setTimeout(openContact, OPEN_CONTACT_DELAY_MS)
    return () => clearTimeout(timeoutId)
  }, [contactRequested])

  function execute(raw: string) {
    const command = raw.trim()
    if (!command) {
      return
    }
    remember(command)
    const result = runCommand(command)
    if (result.action === 'clear') {
      setEntries([])
    } else {
      print(command, result.output)
    }
    if (result.action === 'open-contact') {
      setContactRequested(true)
    }
  }

  function remember(command: string) {
    setHistory((previous) => [...previous, command])
    setHistoryIndex(null)
    setInput('')
  }

  function print(command: string, output: string[]) {
    const entry = { id: nextId.current++, command, output }
    setEntries((previous) => [...previous, entry].slice(-MAX_ENTRIES))
  }

  function showHistory(index: number | null) {
    setHistoryIndex(index)
    setInput(index === null ? '' : history[index])
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowUp' && history.length > 0) {
      event.preventDefault()
      showHistory(historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1))
    } else if (event.key === 'ArrowDown' && historyIndex !== null) {
      event.preventDefault()
      showHistory(historyIndex + 1 < history.length ? historyIndex + 1 : null)
    } else if (event.key === 'ArrowRight' && event.currentTarget.selectionStart === input.length) {
      const [match] = suggest(input)
      if (input && match && match.command !== input) {
        event.preventDefault()
        setInput(match.command)
      }
    }
  }

  return (
    <div className={styles.terminal}>
      <div className={styles.screen}>
        <div className={styles.banner}>
          <p>MaylethOS XP [Versión 5.1.2600]</p>
          <p>
            (C) Copyright 1985-2026 Mayleth Corp. Si tarda, no es Internet Explorer: es el plan
            gratuito.
          </p>
        </div>
        <div className={styles.history}>
          <div aria-live="polite">
            {entries.map((entry) => (
              <div key={entry.id} className={styles.entry}>
                <p>
                  {PROMPT}
                  {entry.command}
                </p>
                {entry.output.map((line, index) => (
                  <p key={index}>{line}</p>
                ))}
              </div>
            ))}
          </div>
        </div>
        <form
          className={styles.prompt}
          onSubmit={(event) => {
            event.preventDefault()
            execute(input)
          }}
        >
          <label htmlFor={inputId}>{PROMPT}</label>
          <input
            id={inputId}
            className={styles.input}
            value={input}
            onChange={(event) => {
              setInput(event.target.value)
              setHistoryIndex(null)
            }}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            spellCheck={false}
            placeholder="escribe help"
            aria-describedby={suggestionsId}
          />
        </form>
      </div>
      <div
        id={suggestionsId}
        className={styles.suggestions}
        role="group"
        aria-label="Sugerencias de comandos"
      >
        <span>Sugerencias:</span>
        {suggest(input)
          .slice(0, MAX_SUGGESTIONS)
          .map(({ command, description }) => (
            <button
              key={command}
              type="button"
              className={styles.suggestion}
              onClick={() => execute(command)}
            >
              <strong>{command}</strong> <span className={styles.description}>· {description}</span>
            </button>
          ))}
        <span className={styles.keys}>→ autocompleta · ↑ historial · Intro ejecuta</span>
      </div>
    </div>
  )
}

export default Terminal

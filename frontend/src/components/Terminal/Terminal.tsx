import { type KeyboardEvent, useId, useRef, useState } from 'react'
import { useDelayedAction } from '../../hooks/useDelayedAction.ts'
import { useLanguage } from '../../i18n/LanguageContext.ts'
import { useTexts } from '../../i18n/useTexts.ts'
import { type CommandResult, complete, runCommand, suggest } from './commands.ts'
import { useCommandHistory } from './useCommandHistory.ts'
import styles from './Terminal.module.css'

const PROMPT = 'C:\\Documents and Settings\\Mayleth>'
const MAX_ENTRIES = 12
const MAX_SUGGESTIONS = 5
const OPEN_WINDOW_DELAY_MS = 1000

type Entry = {
  id: number
  command: string
  output: string[]
}

type TerminalProps = {
  onOpenContact: () => void
  onOpenProject: (slug: string) => void
  onQuack: () => void
}

function Terminal({ onOpenContact, onOpenProject, onQuack }: TerminalProps) {
  const { language } = useLanguage()
  const texts = useTexts().terminal
  const [entries, setEntries] = useState<Entry[]>([])
  const [input, setInput] = useState('')
  const nextId = useRef(0)
  const inputId = useId()
  const suggestionsId = useId()
  const history = useCommandHistory()
  const openContactSoon = useDelayedAction(onOpenContact, OPEN_WINDOW_DELAY_MS)
  const pendingProject = useRef('')
  const openProjectSoon = useDelayedAction(
    () => onOpenProject(pendingProject.current),
    OPEN_WINDOW_DELAY_MS,
  )

  function execute(raw: string) {
    const command = raw.trim()
    if (!command) {
      return
    }
    history.add(command)
    setInput('')
    const result = runCommand(command, Math.random, language)
    if (result.action === 'clear') {
      setEntries([])
    } else {
      print(command, result)
    }
    runAction(result)
  }

  function runAction({ action, openProject }: CommandResult) {
    if (action === 'open-contact') {
      openContactSoon()
    } else if (action === 'quack') {
      onQuack()
    } else if (openProject) {
      pendingProject.current = openProject
      openProjectSoon()
    }
  }

  function print(command: string, { output, load }: CommandResult) {
    const id = nextId.current++
    setEntries((previous) => [...previous, { id, command, output }].slice(-MAX_ENTRIES))
    if (load) {
      loadInto(id, load)
    }
  }

  async function loadInto(id: number, load: () => Promise<string[]>) {
    try {
      append(id, await load())
    } catch {
      append(id, [texts.apiError])
    }
  }

  function append(id: number, lines: string[]) {
    setEntries((previous) =>
      previous.map((entry) =>
        entry.id === id ? { ...entry, output: [...entry.output, ...lines] } : entry,
      ),
    )
  }

  function textFor(event: KeyboardEvent<HTMLInputElement>): string | undefined {
    switch (event.key) {
      case 'ArrowUp':
        return history.previous()
      case 'ArrowDown':
        return history.next()
      case 'ArrowRight':
        return event.currentTarget.selectionStart === input.length
          ? complete(input, language)
          : undefined
      default:
        return undefined
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const text = textFor(event)
    if (text !== undefined) {
      event.preventDefault()
      setInput(text)
    }
  }

  return (
    <div className={styles.terminal}>
      <div className={styles.screen}>
        <div className={styles.banner}>
          <p>{texts.version}</p>
          <p>{texts.copyright}</p>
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
              history.stopBrowsing()
            }}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            spellCheck={false}
            placeholder={texts.placeholder}
            aria-describedby={suggestionsId}
          />
        </form>
      </div>
      <div
        id={suggestionsId}
        className={styles.suggestions}
        role="group"
        aria-label={texts.suggestions}
      >
        <span>{texts.suggestionsTitle}</span>
        {suggest(input, language)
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
        <span className={styles.keys}>{texts.keys}</span>
      </div>
    </div>
  )
}

export default Terminal

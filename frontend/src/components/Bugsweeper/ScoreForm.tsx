import { type FormEvent, useEffect, useId, useRef, useState } from 'react'
import type { SavedScore, SaveResult } from '../../api/bugsweeper.ts'
import { isValidNickname, MAX_NICKNAME_LENGTH } from '../../games/nickname.ts'
import { useTexts } from '../../i18n/useTexts.ts'
import styles from './Bugsweeper.module.css'

type SaveError = 'invalid' | 'rate-limited' | 'failed'

type ScoreFormProps = {
  onSave: (nickname: string) => Promise<SaveResult>
  onSaved: (score: SavedScore) => void
}

function ScoreForm({ onSave, onSaved }: ScoreFormProps) {
  const texts = useTexts().bugsweeper
  const inputId = useId()
  const rulesId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [nickname, setNickname] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<SaveError>()

  useEffect(() => {
    inputRef.current!.focus()
  }, [])

  async function submit(event: FormEvent) {
    event.preventDefault()
    const trimmed = nickname.trim()
    if (!isValidNickname(trimmed)) {
      setError('invalid')
      return
    }
    setSaving(true)
    setError(undefined)
    try {
      const result = await onSave(trimmed)
      if (result.status === 'saved') {
        onSaved(result.score)
        return
      }
      setError(result.status)
    } catch {
      setError('failed')
    }
    setSaving(false)
  }

  return (
    <form className={styles.scoreForm} onSubmit={submit}>
      <label htmlFor={inputId}>{texts.nicknameLabel}</label>
      <input
        ref={inputRef}
        id={inputId}
        className={styles.nickname}
        value={nickname}
        maxLength={MAX_NICKNAME_LENGTH}
        autoComplete="nickname"
        aria-describedby={rulesId}
        aria-invalid={error === 'invalid'}
        onChange={(event) => setNickname(event.target.value)}
      />
      <p id={rulesId} className={styles.rules}>
        {texts.nicknameRules}
      </p>
      {error && (
        <p role="alert" className={styles.formError}>
          {texts.saveErrors[error]}
        </p>
      )}
      <button type="submit" className={styles.playAgain} disabled={saving}>
        {saving ? texts.saving : texts.save}
      </button>
    </form>
  )
}

export default ScoreForm

import { type ReactNode, useEffect, useState } from 'react'
import { setApiLanguage } from '../api/request.ts'
import { readStored, writeStored } from '../storage/safeStorage.ts'
import { type Language, LanguageContext } from './LanguageContext.ts'

const STORAGE_KEY = 'maylethos:language'

type LanguageProviderProps = {
  children: ReactNode
}

function initialLanguage(): Language {
  const stored = readStored(STORAGE_KEY)
  if (stored === 'es' || stored === 'en') {
    return stored
  }
  return navigator.language.startsWith('en') ? 'en' : 'es'
}

function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguage] = useState(initialLanguage)
  setApiLanguage(language)

  useEffect(() => {
    writeStored(STORAGE_KEY, language)
    document.documentElement.lang = language
  }, [language])

  function toggleLanguage() {
    setLanguage((current) => (current === 'es' ? 'en' : 'es'))
  }

  return <LanguageContext value={{ language, toggleLanguage }}>{children}</LanguageContext>
}

export default LanguageProvider

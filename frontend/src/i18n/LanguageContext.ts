import { createContext, useContext } from 'react'

export type Language = 'es' | 'en'

type LanguageState = {
  language: Language
  toggleLanguage: () => void
}

export const LanguageContext = createContext<LanguageState>({
  language: 'es',
  toggleLanguage: () => {},
})

export function useLanguage() {
  return useContext(LanguageContext)
}

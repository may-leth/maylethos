import { en } from './en.ts'
import { es } from './es.ts'
import { useLanguage } from './LanguageContext.ts'

export const TEXTS = { es, en }

export function useTexts() {
  return TEXTS[useLanguage().language]
}

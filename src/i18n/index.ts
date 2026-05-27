import { createI18n } from 'vue-i18n'
import es from './locales/es'
import en from './locales/en'

export const supportedLocales = ['es', 'en'] as const
export type SupportedLocale = (typeof supportedLocales)[number]

export const i18n = createI18n({
  legacy: false,
  locale: 'es',
  fallbackLocale: 'en',
  messages: {
    es,
    en
  }
})

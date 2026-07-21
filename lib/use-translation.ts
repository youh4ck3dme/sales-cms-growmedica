'use client'

import { useLanguage } from './language-context'
import commonSk from '@/i18n/locales/sk/common.json'
import commonEn from '@/i18n/locales/en/common.json'
import navigationSk from '@/i18n/locales/sk/navigation.json'
import navigationEn from '@/i18n/locales/en/navigation.json'
import pagesSk from '@/i18n/locales/sk/pages.json'
import pagesEn from '@/i18n/locales/en/pages.json'
import formsSk from '@/i18n/locales/sk/forms.json'
import formsEn from '@/i18n/locales/en/forms.json'
import messagesSk from '@/i18n/locales/sk/messages.json'
import messagesEn from '@/i18n/locales/en/messages.json'

type Language = 'sk' | 'en'

interface TranslationStrings {
  [key: string]: string | TranslationStrings
}

interface Translations {
  [language: string]: {
    [namespace: string]: TranslationStrings
  }
}

const translations: Translations = {
  sk: {
    common: commonSk as TranslationStrings,
    navigation: navigationSk as TranslationStrings,
    pages: pagesSk as TranslationStrings,
    forms: formsSk as TranslationStrings,
    messages: messagesSk as TranslationStrings,
  },
  en: {
    common: commonEn as TranslationStrings,
    navigation: navigationEn as TranslationStrings,
    pages: pagesEn as TranslationStrings,
    forms: formsEn as TranslationStrings,
    messages: messagesEn as TranslationStrings,
  },
}

function getNestedValue(obj: any, path: string): string {
  return path.split('.').reduce((current, prop) => current?.[prop], obj) || path
}

export function useTranslation(namespace: string = 'common') {
  const { language } = useLanguage()

  const t = (key: string, defaultValue?: string): string => {
    const value =
      getNestedValue(translations[language]?.[namespace], key) ||
      getNestedValue(translations.sk?.[namespace], key) ||
      defaultValue ||
      key

    return typeof value === 'string' ? value : key
  }

  return { t, language }
}

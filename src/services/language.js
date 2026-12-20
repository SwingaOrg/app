import { getLocales } from 'expo-localization'
import { I18n } from 'i18n-js'
import moment from 'moment/min/moment-with-locales'

import { LogUtils, debugEnabled } from '../utils'

// call sites that import it on its own need a wrapper that keeps `this`.
const i18n = new I18n()
const translate = (scope, options) => i18n.t(scope, options)

const findBestAvailableLanguage = languageTags => {
  const supported = languageTags.map(tag => tag.toLowerCase())
  const locales = getLocales()

  const pick = candidate => {
    if (!candidate) {
      return undefined
    }

    const index = supported.indexOf(candidate.toLowerCase())
    return index === -1 ? undefined : languageTags[index]
  }

  for (const locale of locales) {
    const languageTag = pick(locale.languageTag)
    if (languageTag) {
      return { languageTag }
    }
  }

  for (const locale of locales) {
    if (!locale.languageCode || !locale.languageScriptCode) {
      continue
    }

    const languageTag = pick(
      `${locale.languageCode}-${locale.languageScriptCode}`,
    )
    if (languageTag) {
      return { languageTag }
    }
  }

  for (const locale of locales) {
    const languageTag = pick(locale.languageCode)
    if (languageTag) {
      return { languageTag }
    }
  }

  return undefined
}

const createLanguageService = () => {
  const log = (message, params, error) => {
    if (!debugEnabled) {
      return
    }

    LogUtils.display({
      name: 'LANGUAGE',
      preview: message,
      value: params || null,
      important: error === true,
    })
  }

  const translationGetters = {
    // lazy requires (metro bundler does not support symlinks)
    sv: () => require('../resources/translations/sv.json'),
    en: () => require('../resources/translations/en.json'),
  }

  const configure = locale => {
    // fallback if no available language fits
    const manual = locale && { languageTag: locale }
    const fallback = { languageTag: 'en' }
    const { languageTag } =
      manual ||
      findBestAvailableLanguage(Object.keys(translationGetters)) ||
      fallback

    // set i18n-js config
    i18n.enableFallback = true
    i18n.defaultLocale = fallback.languageTag
    i18n.translations = {
      [languageTag]: translationGetters[languageTag](),
    }
    i18n.locale = languageTag
    moment.locale(languageTag)

    log('Configure', {
      locale: i18n.locale,
      translations: Object.keys(i18n.translations),
    })
  }

  const getLocale = () => i18n.locale

  return {
    configure,
    getLocale,
    t: translate,
  }
}

export const Language = createLanguageService()
export const t = translate

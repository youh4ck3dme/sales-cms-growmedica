import { WordPressConnector } from '@/lib/api-connectors/wordpress'
import {
  getWordPressAppPassword,
  getWordPressAppUser,
  getWordPressBaseUrl,
  isWordPressBaseConfigured,
  isWordPressConfigured,
} from '@/lib/env'

/** Read-only (public) or full write access when app password is set. */
export function wordpressFromEnv() {
  if (!isWordPressBaseConfigured()) return null
  return new WordPressConnector({
    siteUrl: getWordPressBaseUrl(),
    // CMS admin login is the email username (info@growmedica.cz), not "www"
    username: getWordPressAppUser(),
    // Application passwords are stored with spaces in WP UI; normalize for Basic auth
    password: getWordPressAppPassword(),
  })
}

export function wordpressWriteFromEnv() {
  if (!isWordPressConfigured()) return null
  return wordpressFromEnv()
}

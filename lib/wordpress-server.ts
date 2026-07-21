import { WordPressConnector } from '@/lib/api-connectors/wordpress'
import { isWordPressConfigured } from '@/lib/env'

export function wordpressFromEnv() {
  if (!isWordPressConfigured()) return null
  return new WordPressConnector({
    siteUrl: process.env.WORDPRESS_BASE_URL!,
    username: process.env.WORDPRESS_APP_USER!,
    password: process.env.WORDPRESS_APP_PASSWORD!,
  })
}

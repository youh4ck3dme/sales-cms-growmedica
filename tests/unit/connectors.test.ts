import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { WooCommerceConnector } from '../../lib/api-connectors/woocommerce'
import { WordPressConnector } from '../../lib/api-connectors/wordpress'

describe('connectors', () => {
  it('WooCommerce reports unconfigured without credentials', () => {
    const woo = new WooCommerceConnector()
    assert.equal(woo.isConfigured(), false)
  })

  it('WordPress reports unconfigured without credentials', () => {
    const wp = new WordPressConnector()
    assert.equal(wp.isConfigured(), false)
  })

  it('WooCommerce accepts config object', () => {
    const woo = new WooCommerceConnector({
      storeUrl: 'https://example.com',
      consumerKey: 'ck_test',
      consumerSecret: 'cs_test',
    })
    assert.equal(woo.isConfigured(), true)
  })
})

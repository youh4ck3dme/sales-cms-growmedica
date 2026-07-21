import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { WooCommerceConnector } from '../../lib/api-connectors/woocommerce'
import { WordPressConnector } from '../../lib/api-connectors/wordpress'
import { ShopifyAdminConnector } from '../../lib/api-connectors/shopify-admin'

describe('connectors', () => {
  it('WooCommerce reports unconfigured without credentials', () => {
    const woo = new WooCommerceConnector()
    assert.equal(woo.isConfigured(), false)
  })

  it('WordPress reports unconfigured without credentials', () => {
    const wp = new WordPressConnector()
    assert.equal(wp.isConfigured(), false)
  })

  it('Shopify reports unconfigured without env', () => {
    const shopify = new ShopifyAdminConnector({
      storeDomain: '',
      accessToken: '',
    })
    assert.equal(shopify.isConfigured(), false)
  })

  it('Shopify accepts config object', () => {
    const shopify = new ShopifyAdminConnector({
      storeDomain: 'demo.myshopify.com',
      accessToken: 'shpat_test',
    })
    assert.equal(shopify.isConfigured(), true)
  })
})

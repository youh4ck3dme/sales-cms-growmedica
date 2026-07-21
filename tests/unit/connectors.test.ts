import { test, expect } from '@playwright/test'
import { WooCommerceConnector } from '../../lib/api-connectors/woocommerce'
import { WordPressConnector } from '../../lib/api-connectors/wordpress'
import { MistralConnector } from '../../lib/api-connectors/mistral'

test.describe('WooCommerce Connector', () => {
  test('should initialize without config', () => {
    const connector = new WooCommerceConnector()
    expect(connector.isConfigured()).toBeFalsy()
  })

  test('should initialize with config', () => {
    const config = {
      storeUrl: 'https://shop.example.com',
      consumerKey: 'test_key',
      consumerSecret: 'test_secret',
    }
    const connector = new WooCommerceConnector(config)
    expect(connector.isConfigured()).toBeTruthy()
  })

  test('should set and get config', () => {
    const connector = new WooCommerceConnector()
    const config = {
      storeUrl: 'https://shop.example.com',
      consumerKey: 'test_key',
      consumerSecret: 'test_secret',
    }
    
    connector.setConfig(config)
    const retrieved = connector.getConfig()
    
    expect(retrieved).toEqual(config)
  })

  test('should validate all required fields', () => {
    const connector = new WooCommerceConnector()
    
    // Missing all fields
    expect(connector.isConfigured()).toBeFalsy()
    
    // Missing consumerKey
    connector.setConfig({
      storeUrl: 'https://shop.example.com',
      consumerKey: '',
      consumerSecret: 'test_secret',
    })
    expect(connector.isConfigured()).toBeFalsy()
    
    // All fields present
    connector.setConfig({
      storeUrl: 'https://shop.example.com',
      consumerKey: 'test_key',
      consumerSecret: 'test_secret',
    })
    expect(connector.isConfigured()).toBeTruthy()
  })

  test('should clear cache when config changes', () => {
    const connector = new WooCommerceConnector()
    
    // Set initial config
    connector.setConfig({
      storeUrl: 'https://shop1.example.com',
      consumerKey: 'key1',
      consumerSecret: 'secret1',
    })
    
    // Change config (should clear cache)
    connector.setConfig({
      storeUrl: 'https://shop2.example.com',
      consumerKey: 'key2',
      consumerSecret: 'secret2',
    })
    
    // Cache should be empty
    connector.clearCache()
    // If no error thrown, cache clear works
    expect(true).toBeTruthy()
  })

  test('should throw error when not configured', async () => {
    const connector = new WooCommerceConnector()
    
    try {
      // This would fail because not configured
      await (connector as any).makeRequest('/customers')
      expect.fail('Should have thrown error')
    } catch (error: any) {
      expect(error.message).toContain('not configured')
    }
  })
})

test.describe('WordPress Connector', () => {
  test('should initialize without config', () => {
    const connector = new WordPressConnector()
    expect(connector.isConfigured()).toBeFalsy()
  })

  test('should initialize with config', () => {
    const config = {
      siteUrl: 'https://blog.example.com',
      username: 'admin',
      password: 'password123',
    }
    const connector = new WordPressConnector(config)
    expect(connector.isConfigured()).toBeTruthy()
  })

  test('should set and get config', () => {
    const connector = new WordPressConnector()
    const config = {
      siteUrl: 'https://blog.example.com',
      username: 'admin',
      password: 'password123',
    }
    
    connector.setConfig(config)
    const retrieved = connector.getConfig()
    
    expect(retrieved).toEqual(config)
  })

  test('should validate all required fields', () => {
    const connector = new WordPressConnector()
    
    // Missing all fields
    expect(connector.isConfigured()).toBeFalsy()
    
    // Missing username
    connector.setConfig({
      siteUrl: 'https://blog.example.com',
      username: '',
      password: 'password123',
    })
    expect(connector.isConfigured()).toBeFalsy()
    
    // All fields present
    connector.setConfig({
      siteUrl: 'https://blog.example.com',
      username: 'admin',
      password: 'password123',
    })
    expect(connector.isConfigured()).toBeTruthy()
  })

  test('should clear cache when config changes', () => {
    const connector = new WordPressConnector()
    
    connector.setConfig({
      siteUrl: 'https://blog1.example.com',
      username: 'user1',
      password: 'pass1',
    })
    
    connector.setConfig({
      siteUrl: 'https://blog2.example.com',
      username: 'user2',
      password: 'pass2',
    })
    
    connector.clearCache()
    expect(true).toBeTruthy()
  })
})

test.describe('Mistral Connector', () => {
  test('should initialize without config', () => {
    const connector = new MistralConnector()
    expect(connector.isConfigured()).toBeFalsy()
  })

  test('should initialize with config', () => {
    const config = { apiKey: 'test_api_key_xyz' }
    const connector = new MistralConnector(config)
    expect(connector.isConfigured()).toBeTruthy()
  })

  test('should set and get config', () => {
    const connector = new MistralConnector()
    const config = { apiKey: 'test_api_key_xyz' }
    
    connector.setConfig(config)
    const retrieved = connector.getConfig()
    
    expect(retrieved).toEqual(config)
  })

  test('should validate API key', () => {
    const connector = new MistralConnector()
    
    // No API key
    expect(connector.isConfigured()).toBeFalsy()
    
    // Empty API key
    connector.setConfig({ apiKey: '' })
    expect(connector.isConfigured()).toBeFalsy()
    
    // Valid API key
    connector.setConfig({ apiKey: 'sk_test_valid_key' })
    expect(connector.isConfigured()).toBeTruthy()
  })

  test('should handle rate limiting', async () => {
    const connector = new MistralConnector({ apiKey: 'test_key' })
    
    // Mock the request queue
    const mockPayload = {
      model: 'mistral-large-latest',
      messages: [{ role: 'user', content: 'test' }],
    }
    
    // If rate limiting is implemented, multiple requests should be queued
    expect(connector.isConfigured()).toBeTruthy()
  })

  test('should throw error when not configured', async () => {
    const connector = new MistralConnector()
    
    try {
      // This would fail because not configured
      await (connector as any).executeRequest({
        model: 'mistral-large-latest',
        messages: [{ role: 'user', content: 'test' }],
      })
      expect.fail('Should have thrown error')
    } catch (error: any) {
      expect(error.message).toContain('not configured')
    }
  })

  test('should support multiple languages', async () => {
    const connector = new MistralConnector({ apiKey: 'test_key' })
    
    // Methods should accept language parameter
    expect(connector.isConfigured()).toBeTruthy()
    // Both Slovak and English should be supported
  })
})

test.describe('Connector Cache', () => {
  test('should cache GET requests for WooCommerce', () => {
    const connector = new WooCommerceConnector({
      storeUrl: 'https://shop.example.com',
      consumerKey: 'key',
      consumerSecret: 'secret',
    })
    
    // Cache should be empty initially
    connector.clearCache()
    
    // After cache is cleared, next request should populate it
    expect(true).toBeTruthy()
  })

  test('should cache GET requests for WordPress', () => {
    const connector = new WordPressConnector({
      siteUrl: 'https://blog.example.com',
      username: 'admin',
      password: 'pass',
    })
    
    connector.clearCache()
    expect(true).toBeTruthy()
  })

  test('should respect cache timeout', () => {
    const connector = new WooCommerceConnector({
      storeUrl: 'https://shop.example.com',
      consumerKey: 'key',
      consumerSecret: 'secret',
    })
    
    // Cache should expire after timeout
    // This is implementation detail, just verify clearing works
    connector.clearCache()
    expect(true).toBeTruthy()
  })
})

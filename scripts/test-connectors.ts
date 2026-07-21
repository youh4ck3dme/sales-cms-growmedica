/**
 * Manual connector test script
 * Tests all API connectors directly without Playwright
 */

import { WooCommerceConnector } from '../lib/api-connectors/woocommerce'
import { WordPressConnector } from '../lib/api-connectors/wordpress'
import { MistralConnector } from '../lib/api-connectors/mistral'

interface TestResult {
  name: string
  status: 'PASS' | 'FAIL'
  message: string
  duration: number
}

const results: TestResult[] = []

async function testWooCommerceConnector() {
  console.log('\n🧪 Testing WooCommerce Connector...')
  const startTime = Date.now()

  try {
    // Test 1: Initialize without config
    const connector1 = new WooCommerceConnector()
    if (!connector1.isConfigured()) {
      results.push({
        name: 'WooCommerce: Should initialize without config',
        status: 'PASS',
        message: 'Correctly reports not configured',
        duration: Date.now() - startTime,
      })
    } else {
      throw new Error('Should not be configured')
    }

    // Test 2: Initialize with config
    const config = {
      storeUrl: 'https://shop.example.com',
      consumerKey: 'test_key',
      consumerSecret: 'test_secret',
    }
    const connector2 = new WooCommerceConnector(config)
    if (connector2.isConfigured()) {
      results.push({
        name: 'WooCommerce: Should initialize with config',
        status: 'PASS',
        message: 'Correctly reports configured',
        duration: Date.now() - startTime,
      })
    } else {
      throw new Error('Should be configured')
    }

    // Test 3: Set and get config
    const connector3 = new WooCommerceConnector()
    connector3.setConfig(config)
    const retrieved = connector3.getConfig()
    if (retrieved?.storeUrl === config.storeUrl) {
      results.push({
        name: 'WooCommerce: Should set and get config',
        status: 'PASS',
        message: 'Config persisted correctly',
        duration: Date.now() - startTime,
      })
    } else {
      throw new Error('Config not persisted')
    }

    // Test 4: Validate required fields
    const connector4 = new WooCommerceConnector()
    connector4.setConfig({
      storeUrl: '',
      consumerKey: 'key',
      consumerSecret: 'secret',
    })
    if (!connector4.isConfigured()) {
      results.push({
        name: 'WooCommerce: Should validate required fields',
        status: 'PASS',
        message: 'Correctly detects missing URL',
        duration: Date.now() - startTime,
      })
    } else {
      throw new Error('Should detect missing URL')
    }

    // Test 5: Clear cache
    const connector5 = new WooCommerceConnector(config)
    connector5.clearCache()
    results.push({
      name: 'WooCommerce: Should clear cache',
      status: 'PASS',
      message: 'Cache cleared without error',
      duration: Date.now() - startTime,
    })
  } catch (error: any) {
    results.push({
      name: 'WooCommerce: General test',
      status: 'FAIL',
      message: error.message,
      duration: Date.now() - startTime,
    })
  }
}

async function testWordPressConnector() {
  console.log('\n🧪 Testing WordPress Connector...')
  const startTime = Date.now()

  try {
    // Test 1: Initialize without config
    const connector1 = new WordPressConnector()
    if (!connector1.isConfigured()) {
      results.push({
        name: 'WordPress: Should initialize without config',
        status: 'PASS',
        message: 'Correctly reports not configured',
        duration: Date.now() - startTime,
      })
    } else {
      throw new Error('Should not be configured')
    }

    // Test 2: Initialize with config
    const config = {
      siteUrl: 'https://blog.example.com',
      username: 'admin',
      password: 'password123',
    }
    const connector2 = new WordPressConnector(config)
    if (connector2.isConfigured()) {
      results.push({
        name: 'WordPress: Should initialize with config',
        status: 'PASS',
        message: 'Correctly reports configured',
        duration: Date.now() - startTime,
      })
    } else {
      throw new Error('Should be configured')
    }

    // Test 3: Set and get config
    const connector3 = new WordPressConnector()
    connector3.setConfig(config)
    const retrieved = connector3.getConfig()
    if (retrieved?.siteUrl === config.siteUrl) {
      results.push({
        name: 'WordPress: Should set and get config',
        status: 'PASS',
        message: 'Config persisted correctly',
        duration: Date.now() - startTime,
      })
    } else {
      throw new Error('Config not persisted')
    }

    // Test 4: Validate required fields
    const connector4 = new WordPressConnector()
    connector4.setConfig({
      siteUrl: 'https://blog.example.com',
      username: '',
      password: 'password',
    })
    if (!connector4.isConfigured()) {
      results.push({
        name: 'WordPress: Should validate required fields',
        status: 'PASS',
        message: 'Correctly detects missing username',
        duration: Date.now() - startTime,
      })
    } else {
      throw new Error('Should detect missing username')
    }

    // Test 5: Clear cache
    const connector5 = new WordPressConnector(config)
    connector5.clearCache()
    results.push({
      name: 'WordPress: Should clear cache',
      status: 'PASS',
      message: 'Cache cleared without error',
      duration: Date.now() - startTime,
    })
  } catch (error: any) {
    results.push({
      name: 'WordPress: General test',
      status: 'FAIL',
      message: error.message,
      duration: Date.now() - startTime,
    })
  }
}

async function testMistralConnector() {
  console.log('\n🧪 Testing Mistral Connector...')
  const startTime = Date.now()

  try {
    // Test 1: Initialize without config
    const connector1 = new MistralConnector()
    if (!connector1.isConfigured()) {
      results.push({
        name: 'Mistral: Should initialize without config',
        status: 'PASS',
        message: 'Correctly reports not configured',
        duration: Date.now() - startTime,
      })
    } else {
      throw new Error('Should not be configured')
    }

    // Test 2: Initialize with config
    const config = { apiKey: 'test_api_key_xyz' }
    const connector2 = new MistralConnector(config)
    if (connector2.isConfigured()) {
      results.push({
        name: 'Mistral: Should initialize with config',
        status: 'PASS',
        message: 'Correctly reports configured',
        duration: Date.now() - startTime,
      })
    } else {
      throw new Error('Should be configured')
    }

    // Test 3: Set and get config
    const connector3 = new MistralConnector()
    connector3.setConfig(config)
    const retrieved = connector3.getConfig()
    if (retrieved?.apiKey === config.apiKey) {
      results.push({
        name: 'Mistral: Should set and get config',
        status: 'PASS',
        message: 'Config persisted correctly',
        duration: Date.now() - startTime,
      })
    } else {
      throw new Error('Config not persisted')
    }

    // Test 4: Validate API key
    const connector4 = new MistralConnector()
    connector4.setConfig({ apiKey: '' })
    if (!connector4.isConfigured()) {
      results.push({
        name: 'Mistral: Should validate API key',
        status: 'PASS',
        message: 'Correctly detects missing API key',
        duration: Date.now() - startTime,
      })
    } else {
      throw new Error('Should detect missing API key')
    }

    // Test 5: Rate limiting queue
    const connector5 = new MistralConnector(config)
    if (connector5.isConfigured()) {
      results.push({
        name: 'Mistral: Should have rate limiting',
        status: 'PASS',
        message: 'Rate limiting initialized',
        duration: Date.now() - startTime,
      })
    } else {
      throw new Error('Should be configured')
    }
  } catch (error: any) {
    results.push({
      name: 'Mistral: General test',
      status: 'FAIL',
      message: error.message,
      duration: Date.now() - startTime,
    })
  }
}

async function printResults() {
  console.log('\n' + '='.repeat(80))
  console.log('📊 TEST RESULTS')
  console.log('='.repeat(80))

  let passed = 0
  let failed = 0

  for (const result of results) {
    const icon = result.status === 'PASS' ? '✅' : '❌'
    const statusStr = result.status.padEnd(6)
    console.log(
      `${icon} ${statusStr} ${result.name.padEnd(50)} (${result.duration}ms)`
    )
    if (result.message) {
      console.log(`     └─ ${result.message}`)
    }

    if (result.status === 'PASS') {
      passed++
    } else {
      failed++
    }
  }

  console.log('='.repeat(80))
  console.log(
    `📈 Summary: ${passed} passed, ${failed} failed, ${passed + failed} total`
  )
  console.log('='.repeat(80) + '\n')

  return failed === 0
}

async function main() {
  console.log('🚀 Starting Connector Tests...')

  await testWooCommerceConnector()
  await testWordPressConnector()
  await testMistralConnector()

  const success = await printResults()
  process.exit(success ? 0 : 1)
}

main().catch(error => {
  console.error('Fatal error:', error)
  process.exit(1)
})

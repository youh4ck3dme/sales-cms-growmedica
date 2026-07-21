'use client'

import { useState, useEffect } from 'react'
import { wooCommerceConnector } from './api-connectors/woocommerce'
import { wordPressConnector } from './api-connectors/wordpress'

interface IntegrationConfig {
  woocommerce?: {
    storeUrl: string
    consumerKey: string
    consumerSecret: string
  }
  wordpress?: {
    siteUrl: string
    username: string
    password: string
  }
  mistral?: {
    apiKey: string
  }
}

const STORAGE_KEY = 'integration_config'

export function useIntegrationConfig() {
  const [config, setConfig] = useState<IntegrationConfig>({})
  const [isLoading, setIsLoading] = useState(true)

  // Load from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setConfig(parsed)
        
        // Apply to connectors
        if (parsed.woocommerce) {
          wooCommerceConnector.setConfig(parsed.woocommerce)
        }
        if (parsed.wordpress) {
          wordPressConnector.setConfig(parsed.wordpress)
        }
      } catch (e) {
        console.error('Failed to parse integration config:', e)
      }
    }
    setIsLoading(false)
  }, [])

  const updateConfig = (newConfig: Partial<IntegrationConfig>) => {
    const updated = { ...config, ...newConfig }
    setConfig(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))

    // Apply to connectors
    if (newConfig.woocommerce) {
      wooCommerceConnector.setConfig(newConfig.woocommerce)
    }
    if (newConfig.wordpress) {
      wordPressConnector.setConfig(newConfig.wordpress)
    }
  }

  const getStatus = () => {
    return {
      woocommerce: wooCommerceConnector.isConfigured(),
      wordpress: wordPressConnector.isConfigured(),
      mistral: !!config.mistral?.apiKey,
    }
  }

  return {
    config,
    updateConfig,
    getStatus,
    isLoading,
  }
}

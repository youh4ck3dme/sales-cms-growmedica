'use client'

/** @deprecated Secrets must live in server env. Kept as no-op for any leftover imports. */
export function useIntegrationConfig() {
  return {
    config: {},
    updateConfig: () => undefined,
    getStatus: () => ({
      woocommerce: false,
      wordpress: false,
      mistral: false,
    }),
    isLoading: false,
  }
}

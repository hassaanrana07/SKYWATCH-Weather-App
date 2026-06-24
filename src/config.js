/**
 * Central env config — never hardcode API keys in components.
 */
export const BASE_URL =
  import.meta.env.VITE_OWM_BASE_URL ?? 'https://api.openweathermap.org'

export const API_KEY = String(import.meta.env.VITE_OWM_API_KEY ?? '').trim()

/**
 * Map Axios / network errors to user-facing messages (Phase 7).
 */
export function getErrorMessage(error) {
  if (!error) return 'Something went wrong. Please try again.'

  if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
    return 'Network error. Check your connection and try again.'
  }

  const status = error.response?.status
  const data = error.response?.data

  if (status === 401) {
    return 'Unauthorized (401). Check VITE_OWM_API_KEY is correct and activated. One Call 3.0 requires a paid OpenWeather plan—other endpoints may still work with a free key.'
  }
  if (status === 404) {
    return 'City not found. Try another name or spelling.'
  }
  if (status === 429) {
    return 'Too many requests. Please wait a moment and try again.'
  }

  const msg =
    typeof data?.message === 'string'
      ? data.message
      : Array.isArray(data?.message)
        ? data.message.join(', ')
        : null

  if (status >= 500) {
    return 'Weather service is temporarily unavailable. Please try again later.'
  }

  return msg || error.message || 'Request failed. Please try again.'
}

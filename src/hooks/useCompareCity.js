import { useEffect, useState } from 'react'
import {
  getCoordinates,
  getCurrentWeather,
  getForecast5Day,
} from '../services/weatherService.js'

/**
 * Compare page: geocode → current + 5-day when `submittedCity` or `reloadKey` changes.
 */
export function useCompareCity(submittedCity, reloadKey = 0) {
  const [coords, setCoords] = useState(null)
  const [current, setCurrent] = useState(null)
  const [forecast, setForecast] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const q = submittedCity?.trim()
    if (!q) {
      setCoords(null)
      setCurrent(null)
      setForecast([])
      setError(null)
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    ;(async () => {
      try {
        const c = await getCoordinates(q)
        const [cur, five] = await Promise.all([
          getCurrentWeather(c.lat, c.lon),
          getForecast5Day(c.lat, c.lon),
        ])
        if (cancelled) return
        setCoords({ ...c })
        setCurrent({
          ...cur,
          displayName: c.name,
          displayCountry: c.country || cur.country,
        })
        setForecast(five)
      } catch (e) {
        console.error('useCompareCity', e)
        if (cancelled) return
        setCoords(null)
        setCurrent(null)
        setForecast([])
        setError(e.userMessage || e.message || 'Failed to load city.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [submittedCity, reloadKey])

  return { coords, current, forecast, loading, error }
}

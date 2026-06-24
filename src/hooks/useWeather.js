import { useCallback, useEffect, useState } from 'react'
import {
  getAirPollution,
  getAirPollutionForecast,
  getCoordinates,
  getCurrentWeather,
  getForecast5Day,
  getOneCall,
} from '../services/weatherService.js'
import { buildDailyFrom5Day } from '../utils/forecastAggregate.js'
import { buildNext24HourlySlots } from '../utils/hourlySeries.js'
import { build14DayOutlook } from '../utils/outlook14.js'

/**
 * Geocode → current + 5-day + air quality; One Call optional; derives 24h hourly + 14-day outlook.
 */
export function useWeather(cityName) {
  const [currentWeather, setCurrentWeather] = useState(null)
  const [hourlyForecast, setHourlyForecast] = useState([])
  const [dailyForecast, setDailyForecast] = useState([])
  const [coordsMeta, setCoordsMeta] = useState(null)
  const [aqiCurrent, setAqiCurrent] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [tick, setTick] = useState(0)

  const refetch = useCallback(() => setTick((t) => t + 1), [])

  useEffect(() => {
    const q = cityName?.trim()
    if (!q) {
      setCurrentWeather(null)
      setHourlyForecast([])
      setDailyForecast([])
      setCoordsMeta(null)
      setAqiCurrent(null)
      setError(null)
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    ;(async () => {
      try {
        const coords = await getCoordinates(q)
        if (cancelled) return
        setCoordsMeta(coords)

        const [current, fiveDay] = await Promise.all([
          getCurrentWeather(coords.lat, coords.lon),
          getForecast5Day(coords.lat, coords.lon),
        ])
        if (cancelled) return

        let pollutionForecast = []
        let pollutionNow = null
        try {
          const [pNow, pFc] = await Promise.all([
            getAirPollution(coords.lat, coords.lon),
            getAirPollutionForecast(coords.lat, coords.lon),
          ])
          pollutionNow = pNow
          pollutionForecast = pFc
        } catch (airErr) {
          console.warn('Air quality unavailable', airErr)
        }

        let daily = []
        let oneCallHourly = []
        try {
          const oneCall = await getOneCall(coords.lat, coords.lon)
          daily = oneCall.daily || []
          oneCallHourly = oneCall.hourly || []
        } catch (oneErr) {
          console.warn('One Call 3.0 unavailable; using 5-day aggregate for daily rows.', oneErr)
          daily = buildDailyFrom5Day(fiveDay)
        }

        const hourlySlots = buildNext24HourlySlots({
          nowUnix: Math.floor(Date.now() / 1000),
          oneCallHourly,
          fiveDay,
          pollutionForecast,
        })
        const daily14 = build14DayOutlook(daily, fiveDay, pollutionForecast)

        setCurrentWeather({
          ...current,
          displayName: coords.name,
          displayCountry: coords.country || current.country,
        })
        setHourlyForecast(hourlySlots)
        setDailyForecast(daily14)
        setAqiCurrent(pollutionNow)
      } catch (e) {
        console.error('useWeather', e)
        if (cancelled) return
        setCurrentWeather(null)
        setHourlyForecast([])
        setDailyForecast([])
        setCoordsMeta(null)
        setAqiCurrent(null)
        setError(e.userMessage || e.message || 'Failed to load weather.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [cityName, tick])

  return {
    currentWeather,
    hourlyForecast,
    dailyForecast,
    coordsMeta,
    aqiCurrent,
    loading,
    error,
    refetch,
  }
}

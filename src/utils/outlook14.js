import { localDateKeyFromUnix } from './formatters.js'
import { avgAqiForLocalDay } from './hourlySeries.js'

function avgWindForDay(dateKey, fiveDay) {
  const vals = fiveDay
    .filter((s) => localDateKeyFromUnix(s.dt) === dateKey)
    .map((s) => s.windSpeed)
    .filter((v) => v != null && !Number.isNaN(v))
  if (!vals.length) return null
  return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10
}

/**
 * Merge One Call / aggregated daily rows with extra days from 5-day slots, then pad to 14 rows.
 */
export function build14DayOutlook(dailyRows, fiveDaySlots, pollutionForecast) {
  const byKey = new Map()

  for (const d of dailyRows || []) {
    const key = localDateKeyFromUnix(d.dt)
    byKey.set(key, { ...d, dateKey: key })
  }

  if (fiveDaySlots?.length) {
    const groups = new Map()
    for (const s of fiveDaySlots) {
      const key = localDateKeyFromUnix(s.dt)
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(s)
    }
    for (const [key, items] of groups) {
      if (byKey.has(key)) continue
      const temps = items.map((i) => i.temp).filter((t) => t != null)
      if (!temps.length) continue
      const mid = items[Math.floor(items.length / 2)]
      byKey.set(key, {
        dt: mid.dt,
        min: Math.min(...temps),
        max: Math.max(...temps),
        humidity: Math.round(
          items.reduce((s, i) => s + (i.humidity || 0), 0) / Math.max(items.length, 1)
        ),
        pop: Math.round(
          items.reduce((s, i) => s + (i.pop || 0), 0) / Math.max(items.length, 1)
        ),
        uvi: null,
        description: mid.description,
        icon: mid.icon,
        sunrise: null,
        sunset: null,
        dateKey: key,
      })
    }
  }

  let rows = [...byKey.values()].sort((a, b) => a.dt - b.dt)

  if (!rows.length) {
    const todayKey = localDateKeyFromUnix(Math.floor(Date.now() / 1000))
    rows.push({
      dt: Math.floor(Date.now() / 1000),
      min: null,
      max: null,
      humidity: null,
      uvi: null,
      description: 'Search a city to load forecast',
      icon: '',
      sunrise: null,
      sunset: null,
      dateKey: todayKey,
      windSpeed: null,
      aqi: null,
      extended: true,
    })
  }

  rows = rows.map((r) => ({
    ...r,
    windSpeed: r.windSpeed ?? avgWindForDay(r.dateKey, fiveDaySlots || []),
    aqi: r.aqi ?? avgAqiForLocalDay(r.dateKey, pollutionForecast || []),
  }))

  const start = rows.length ? rows[0].dt : Math.floor(Date.now() / 1000)
  while (rows.length < 14) {
    const last = rows[rows.length - 1]
    const base = last?.dt ?? start
    const nextDt = base + 86400
    rows.push({
      dt: nextDt,
      min: null,
      max: null,
      humidity: null,
      uvi: null,
      description: 'No provider data for this day',
      icon: '',
      sunrise: null,
      sunset: null,
      dateKey: localDateKeyFromUnix(nextDt),
      windSpeed: null,
      aqi: null,
      extended: true,
    })
  }

  return rows.slice(0, 14).map((r) => ({
    ...r,
    aqi: r.aqi ?? avgAqiForLocalDay(r.dateKey, pollutionForecast || []),
  }))
}

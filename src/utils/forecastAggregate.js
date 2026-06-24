import { localDateKeyFromUnix } from './formatters.js'

/**
 * When One Call 3.0 is unavailable (e.g. free-tier key), build daily rows from 5-day/3h slots.
 * Shape matches One Call daily entries used by the UI.
 */
export function buildDailyFrom5Day(slots) {
  if (!slots?.length) return []
  const groups = new Map()
  for (const s of slots) {
    const key = localDateKeyFromUnix(s.dt)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(s)
  }
  const sortedKeys = [...groups.keys()].sort()
  return sortedKeys.map((dayKey) => {
    const items = groups.get(dayKey)
    const temps = items.map((i) => i.temp).filter((t) => t != null && !Number.isNaN(t))
    const hums = items.map((i) => i.humidity).filter((h) => h != null && !Number.isNaN(h))
    const minT = temps.length ? Math.min(...temps) : null
    const maxT = temps.length ? Math.max(...temps) : null
    const avgHum = hums.length ? Math.round(hums.reduce((a, b) => a + b, 0) / hums.length) : null

    const counts = {}
    for (const i of items) {
      const d = (i.description || 'unknown').toLowerCase()
      counts[d] = (counts[d] || 0) + 1
    }
    const topDesc = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || ''
    const rep = items.find((i) => (i.description || '').toLowerCase() === topDesc) || items[0]
    const mid = items[Math.floor(items.length / 2)] || items[0]

    const winds = items.map((i) => i.windSpeed).filter((w) => w != null && !Number.isNaN(w))
    const avgWind = winds.length
      ? Math.round((winds.reduce((a, b) => a + b, 0) / winds.length) * 10) / 10
      : null

    return {
      dt: mid.dt,
      sunrise: null,
      sunset: null,
      min: minT,
      max: maxT,
      humidity: avgHum,
      uvi: null,
      description: rep.description || topDesc,
      icon: rep.icon || '',
      windSpeed: avgWind,
    }
  })
}

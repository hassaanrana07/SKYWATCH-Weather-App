import { localDateKeyFromUnix } from './formatters.js'

function next24LocalHourStarts(nowUnix) {
  const out = []
  const d = new Date(nowUnix * 1000)
  d.setMinutes(0, 0, 0)
  d.setSeconds(0, 0)
  d.setMilliseconds(0)
  d.setHours(d.getHours() + 1)
  for (let i = 0; i < 24; i++) {
    const t = new Date(d.getTime())
    t.setHours(d.getHours() + i)
    out.push(Math.floor(t.getTime() / 1000))
  }
  return out
}

function pickNearestAqi(dt, pollutionList, maxDiffSec = 3600) {
  if (!pollutionList?.length) return null
  let best = null
  let bestDiff = Infinity
  for (const p of pollutionList) {
    const diff = Math.abs(p.dt - dt)
    if (diff < bestDiff) {
      bestDiff = diff
      best = p.aqi
    }
  }
  if (bestDiff > maxDiffSec) return null
  return best
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

/** Interpolate scalar over time between forecast slots (3h). */
function interpolateScalar(targetDt, slots, key) {
  const sorted = [...slots].sort((x, y) => x.dt - y.dt)
  if (!sorted.length) return null
  if (targetDt <= sorted[0].dt) return sorted[0][key]
  if (targetDt >= sorted[sorted.length - 1].dt) return sorted[sorted.length - 1][key]
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i]
    const b = sorted[i + 1]
    if (targetDt >= a.dt && targetDt <= b.dt) {
      const t = (targetDt - a.dt) / Math.max(b.dt - a.dt, 1)
      const va = a[key]
      const vb = b[key]
      if (va == null || vb == null) return va ?? vb
      return lerp(va, vb, t)
    }
  }
  return null
}

function nearestSlot(targetDt, slots) {
  let best = slots[0]
  let diff = Math.abs(best.dt - targetDt)
  for (const s of slots) {
    const d = Math.abs(s.dt - targetDt)
    if (d < diff) {
      diff = d
      best = s
    }
  }
  return best
}

/**
 * Build 24 consecutive local clock hours (labels like 8 PM) with merged metrics.
 * Prefers One Call hourly when present; otherwise interpolates 5-day / 3h slots.
 */
export function buildNext24HourlySlots({
  nowUnix = Math.floor(Date.now() / 1000),
  oneCallHourly = [],
  fiveDay = [],
  pollutionForecast = [],
}) {
  const targets = next24LocalHourStarts(nowUnix)
  const sortedFive = [...fiveDay].sort((a, b) => a.dt - b.dt)
  const sortedOne = [...oneCallHourly].sort((a, b) => a.dt - b.dt)

  return targets.map((dt) => {
    const hourLabel = new Date(dt * 1000).toLocaleTimeString(undefined, {
      hour: 'numeric',
      hour12: true,
    })

    let temp
    let humidity
    let windSpeed
    let pop
    let description = ''
    let icon = ''

    if (sortedOne.length) {
      if (dt <= sortedOne[0].dt) {
        const h = sortedOne[0]
        temp = h.temp
        humidity = h.humidity
        windSpeed = h.windSpeed
        pop = h.pop
        description = h.description
        icon = h.icon
      } else if (dt >= sortedOne[sortedOne.length - 1].dt) {
        const h = sortedOne[sortedOne.length - 1]
        temp = h.temp
        humidity = h.humidity
        windSpeed = h.windSpeed
        pop = h.pop
        description = h.description
        icon = h.icon
      } else {
        for (let i = 0; i < sortedOne.length - 1; i++) {
          const a = sortedOne[i]
          const b = sortedOne[i + 1]
          if (dt >= a.dt && dt <= b.dt) {
            const t = (dt - a.dt) / Math.max(b.dt - a.dt, 1)
            temp = lerp(a.temp, b.temp, t)
            humidity = Math.round(lerp(a.humidity ?? 0, b.humidity ?? 0, t))
            windSpeed = lerp(a.windSpeed ?? 0, b.windSpeed ?? 0, t)
            pop =
              a.pop != null && b.pop != null ? Math.round(lerp(a.pop, b.pop, t)) : a.pop ?? b.pop
            description = t < 0.5 ? a.description : b.description
            icon = t < 0.5 ? a.icon : b.icon
            break
          }
        }
      }
    }

    if (temp == null && sortedOne.length) {
      const h = nearestSlot(dt, sortedOne)
      temp = h.temp
      humidity = h.humidity
      windSpeed = h.windSpeed
      pop = h.pop
      description = h.description || ''
      icon = h.icon || ''
    }

    if (temp == null && sortedFive.length) {
      temp = interpolateScalar(dt, sortedFive, 'temp')
      humidity = Math.round(interpolateScalar(dt, sortedFive, 'humidity') ?? 0)
      windSpeed = interpolateScalar(dt, sortedFive, 'windSpeed')
      pop = Math.round(interpolateScalar(dt, sortedFive, 'pop') ?? 0)
      const slot = nearestSlot(dt, sortedFive)
      description = slot?.description || ''
      icon = slot?.icon || ''
    }

    const aqi = pickNearestAqi(dt, pollutionForecast, 5400)

    return {
      dt,
      hourLabel,
      temp,
      humidity,
      windSpeed,
      pop,
      description,
      icon,
      aqi,
    }
  })
}

export function avgAqiForLocalDay(dateKey, pollutionForecast) {
  if (!pollutionForecast?.length) return null
  const vals = pollutionForecast
    .filter((p) => localDateKeyFromUnix(p.dt) === dateKey)
    .map((p) => p.aqi)
    .filter((v) => v != null)
  if (!vals.length) return null
  return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length)
}

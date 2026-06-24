export function windDirectionFromDeg(deg) {
  if (deg == null || Number.isNaN(deg)) return '—'
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  const ix = Math.round(deg / 45) % 8
  return dirs[ix]
}

export function formatLocalTime(unixSec, timeZoneSec = 0) {
  const d = new Date((unixSec + timeZoneSec) * 1000)
  return d.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatTimeOnly(unixSec) {
  return new Date(unixSec * 1000).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatSunTime(unixSec, timeZoneSec = 0) {
  const d = new Date((unixSec + timeZoneSec) * 1000)
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
}

export function iconUrl(code) {
  if (!code) return ''
  return `https://openweathermap.org/img/wn/${code}@2x.png`
}

export function sanitizeFilenamePart(name) {
  return String(name || 'City')
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 40) || 'City'
}

export function ymdLocal(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function localDateKeyFromUnix(unixSec) {
  const d = new Date(unixSec * 1000)
  return ymdLocal(d)
}

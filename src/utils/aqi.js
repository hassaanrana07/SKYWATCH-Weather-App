/** OpenWeather air pollution `main.aqi` scale (1–5). */
export function aqiLabel(aqi) {
  if (aqi == null) return '—'
  const n = Number(aqi)
  const map = {
    1: 'Good',
    2: 'Fair',
    3: 'Moderate',
    4: 'Poor',
    5: 'Very poor',
  }
  return map[n] || '—'
}

export function aqiColorClass(aqi) {
  const n = Number(aqi)
  if (!n) return 'text-slate-400'
  if (n <= 1) return 'text-emerald-400'
  if (n === 2) return 'text-lime-300'
  if (n === 3) return 'text-amber-300'
  if (n === 4) return 'text-orange-400'
  return 'text-red-400'
}

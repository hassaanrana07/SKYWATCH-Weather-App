/** Lightweight SVG sparkline for 24h temperature. */
export function WeatherSparkline({ values, className = '' }) {
  const v = (values || []).map(Number).filter((x) => !Number.isNaN(x))
  if (v.length < 2) return null
  const min = Math.min(...v)
  const max = Math.max(...v)
  const pad = 4
  const W = 280
  const H = 72
  const innerW = W - pad * 2
  const innerH = H - pad * 2
  const pts = v.map((temp, i) => {
    const x = pad + (i / Math.max(v.length - 1, 1)) * innerW
    const t = max === min ? 0.5 : (temp - min) / (max - min)
    const y = pad + innerH - t * innerH
    return `${x.toFixed(1)},${y.toFixed(1)}`
  })
  const d = `M ${pts.join(' L ')}`
  return (
    <div className={className}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-20 w-full" role="img" aria-label="Temperature trend">
        <defs>
          <linearGradient id="sw-spark" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <path
          d={d}
          fill="none"
          stroke="url(#sw-spark)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
        <span>Low {Math.round(min)}°</span>
        <span>High {Math.round(max)}°</span>
      </div>
    </div>
  )
}

export function HumidityBars({ slots }) {
  if (!slots?.length) return null
  const displaySlots = slots.slice(0, 24)
  const hums = displaySlots.map((s) => s.humidity).filter((h) => h != null)
  const maxH = Math.max(...hums, 100)
  return (
    <div className="flex h-16 items-end gap-0.5 w-full">
      {displaySlots.map((s) => {
        const h = s.humidity != null ? Math.round((s.humidity / maxH) * 100) : 4
        return (
          <div
            key={s.dt}
            title={`${s.hourLabel}: ${s.humidity ?? '—'}%`}
            className="flex-1 rounded-t bg-gradient-to-t from-sky-600/30 to-sky-400/80 transition hover:from-sky-500/50 hover:to-sky-300"
            style={{ height: `${Math.max(h, 8)}%` }}
          />
        )
      })}
    </div>
  )
}

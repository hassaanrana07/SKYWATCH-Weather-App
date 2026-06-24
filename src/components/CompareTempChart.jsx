/**
 * Mini SVG line chart: two series (next 8 temps) normalized to chart height.
 */
export function CompareTempChart({ seriesA, seriesB, labelA, labelB }) {
  const a = seriesA?.length ? seriesA : []
  const b = seriesB?.length ? seriesB : []
  const vals = [...a, ...b].filter((v) => v != null && !Number.isNaN(v))
  const min = vals.length ? Math.min(...vals) : 0
  const max = vals.length ? Math.max(...vals) : 1
  const pad = 8
  const W = 320
  const H = 120
  const innerW = W - pad * 2
  const innerH = H - pad * 2

  const line = (arr, color) => {
    if (!arr.length) return null
    const pts = arr.map((temp, i) => {
      const x = pad + (i / Math.max(arr.length - 1, 1)) * innerW
      const t = max === min ? 0.5 : (temp - min) / (max - min)
      const y = pad + innerH - t * innerH
      return `${x},${y}`
    })
    return (
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts.join(' ')}
      />
    )
  }

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white/75 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-900/40">
      <p className="mb-3 text-sm font-medium text-slate-800 dark:text-slate-200">24h temperature trend (3h steps)</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-40 w-full" role="img" aria-label="Temperature comparison chart">
        <rect x="0" y="0" width={W} height={H} fill="transparent" />
        {line(a.slice(0, 8), '#60a5fa')}
        {line(b.slice(0, 8), '#fb923c')}
      </svg>
      <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-400">
        <span className="inline-flex items-center gap-2">
          <span className="h-0.5 w-6 bg-sky-400" /> {labelA || 'City A'}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-0.5 w-6 bg-orange-400" /> {labelB || 'City B'}
        </span>
      </div>
    </div>
  )
}

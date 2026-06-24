import { iconUrl } from '../utils/formatters.js'
import { useUnit } from '../context/UnitContext.jsx'

function RelBadges({ rel }) {
  if (!rel) return null
  const chip = (text, tone) => (
    <span
      className={
        tone === 'high'
          ? 'rounded-full border border-orange-400/60 bg-orange-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-orange-800 dark:border-orange-500/50 dark:bg-orange-500/15 dark:text-orange-200'
          : 'rounded-full border border-blue-400/60 bg-blue-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-blue-800 dark:border-blue-500/45 dark:bg-blue-500/10 dark:text-blue-200'
      }
    >
      {text}
    </span>
  )
  const items = []
  if (rel.temp === 'high') items.push(chip('Warmer', 'high'))
  if (rel.temp === 'low') items.push(chip('Cooler', 'low'))
  if (rel.hum === 'high') items.push(chip('More humid', 'high'))
  if (rel.hum === 'low') items.push(chip('Less humid', 'low'))
  if (rel.wind === 'high') items.push(chip('Windier', 'high'))
  if (rel.wind === 'low') items.push(chip('Calmer air', 'low'))
  if (!items.length) return null
  return <div className="flex flex-wrap gap-1">{items}</div>
}

export function CompareCityCard({ title, current, loading, error, rel }) {
  const { formatTemp, formatWind } = useUnit()
  if (loading) {
    return (
      <div className="min-h-[220px] flex-1 animate-pulse rounded-2xl border border-slate-200/90 bg-white/70 p-6 backdrop-blur dark:border-white/10 dark:bg-slate-900/40" />
    )
  }
  if (error) {
    return (
      <div className="min-h-[220px] flex-1 rounded-2xl border border-red-300/80 bg-red-50 p-6 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/30 dark:text-red-100">
        <p className="font-semibold text-red-900 dark:text-white">{title}</p>
        <p className="mt-2">{error}</p>
      </div>
    )
  }
  if (!current) {
    return (
      <div className="min-h-[220px] flex-1 rounded-2xl border border-dashed border-slate-300/90 bg-white/50 p-6 text-center text-sm text-slate-500 dark:border-white/15 dark:bg-slate-900/20 dark:text-slate-500">
        Search for {title}
      </div>
    )
  }

  const c = current

  return (
    <article className="flex-1 rounded-2xl border border-slate-200/90 bg-white/80 p-6 shadow-lg backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:border-blue-400/40 hover:shadow-xl dark:border-white/10 dark:bg-slate-900/50 dark:shadow-black/20 dark:hover:border-blue-500/25">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300/90">
            {title}
          </p>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
            {c.displayName || c.cityName}
            <span className="text-slate-500 dark:text-slate-500">, {c.displayCountry || c.country}</span>
          </h3>
        </div>
        <RelBadges rel={rel} />
      </div>
      <div className="flex items-center gap-4">
        <span className="text-5xl font-bold text-slate-900 dark:text-white">{formatTemp(c.temp, false)}</span>
        {c.icon ? (
          <img src={iconUrl(c.icon)} alt="" className="h-16 w-16 object-contain" />
        ) : null}
        <p className="text-sm capitalize text-slate-600 dark:text-slate-400">{c.description}</p>
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/90 p-2 dark:border-white/5 dark:bg-slate-950/40">
          <dt className="text-slate-500">Feels like</dt>
          <dd className="font-medium text-slate-900 dark:text-slate-100">{formatTemp(c.feelsLike, true)}</dd>
        </div>
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/90 p-2 dark:border-white/5 dark:bg-slate-950/40">
          <dt className="text-slate-500">Humidity</dt>
          <dd className="font-medium text-slate-900 dark:text-slate-100">{c.humidity}%</dd>
        </div>
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/90 p-2 dark:border-white/5 dark:bg-slate-950/40">
          <dt className="text-slate-500">Wind</dt>
          <dd className="font-medium text-slate-900 dark:text-slate-100">
            {formatWind(c.windSpeed)}
          </dd>
        </div>
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/90 p-2 dark:border-white/5 dark:bg-slate-950/40">
          <dt className="text-slate-500">Visibility</dt>
          <dd className="font-medium text-slate-900 dark:text-slate-100">
            {c.visibility != null ? `${c.visibility.toFixed(1)} km` : '—'}
          </dd>
        </div>
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/90 p-2 dark:border-white/5 dark:bg-slate-950/40">
          <dt className="text-slate-500">Pressure</dt>
          <dd className="font-medium text-slate-900 dark:text-slate-100">{c.pressure ?? '—'} hPa</dd>
        </div>
      </dl>
    </article>
  )
}

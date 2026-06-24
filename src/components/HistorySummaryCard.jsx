import { useUnit } from '../context/UnitContext.jsx'

export function HistorySummaryCard({ avg, max, min, dominant }) {
  const { formatTemp } = useUnit()
  return (
    <section className="grid gap-4 rounded-2xl border border-slate-200/90 bg-white/75 p-6 shadow-sm backdrop-blur-xl sm:grid-cols-2 lg:grid-cols-4 dark:border-white/10 dark:bg-slate-900/50">
      <div>
        <p className="text-xs uppercase text-slate-500">Avg temp</p>
        <p className="text-2xl font-semibold text-slate-900 dark:text-white">{avg != null ? formatTemp(avg, true) : '—'}</p>
      </div>
      <div>
        <p className="text-xs uppercase text-slate-500">Max</p>
        <p className="text-2xl font-semibold text-orange-600 dark:text-orange-200">
          {max != null ? formatTemp(max, true) : '—'}
        </p>
      </div>
      <div>
        <p className="text-xs uppercase text-slate-500">Min</p>
        <p className="text-2xl font-semibold text-sky-600 dark:text-sky-200">
          {min != null ? formatTemp(min, true) : '—'}
        </p>
      </div>
      <div>
        <p className="text-xs uppercase text-slate-500">Dominant condition</p>
        <p className="text-lg font-medium capitalize text-slate-800 dark:text-slate-100">{dominant || '—'}</p>
      </div>
    </section>
  )
}


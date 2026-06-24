import { iconUrl, formatTimeOnly } from '../utils/formatters.js'
import { useUnit } from '../context/UnitContext.jsx'

export function HistoryHourlyTable({ rows }) {
  const { formatTemp, formatWind } = useUnit()
  if (!rows?.length) return null
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200/90 bg-white/75 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-900/40">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-slate-200/90 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-white/10 dark:bg-slate-950/50 dark:text-slate-500">
          <tr>
            <th className="px-4 py-3">Time</th>
            <th className="px-4 py-3">Sky</th>
            <th className="px-4 py-3">Temp</th>
            <th className="px-4 py-3">Humidity</th>
            <th className="px-4 py-3">Wind</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200/80 dark:divide-white/5">
          {rows.map((r) => (
            <tr key={r.dt} className="transition hover:bg-slate-50/90 dark:hover:bg-white/[0.03]">
              <td className="px-4 py-3 text-slate-700 dark:text-slate-200">{formatTimeOnly(r.dt)}</td>
              <td className="px-4 py-2">
                {r.icon ? (
                  <img src={iconUrl(r.icon)} alt="" className="h-9 w-9 object-contain" />
                ) : (
                  '—'
                )}
              </td>
              <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{formatTemp(r.temp, true)}</td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{r.humidity ?? '—'}%</td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                {formatWind(r.windSpeed)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

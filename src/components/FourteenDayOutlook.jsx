import { iconUrl } from '../utils/formatters.js'
import { aqiColorClass, aqiLabel } from '../utils/aqi.js'
import { useUnit } from '../context/UnitContext.jsx'

export function FourteenDayOutlook({ days }) {
  const { formatTemp, formatWind } = useUnit()
  const actualDays = days?.filter(d => !d.extended) || []
  if (!actualDays.length) return null

  return (
    <section>
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Forecast</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Available daily forecast data.
        </p>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white/75 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/45">
        <ul className="divide-y divide-slate-200/80 dark:divide-white/5">
          {actualDays.map((d, idx) => {
            const label = new Date(d.dt * 1000).toLocaleDateString(undefined, {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
            })
            return (
              <li
                key={`${d.dt}-${idx}`}
                className="flex flex-wrap items-center gap-3 px-4 py-3 transition duration-200 hover:bg-slate-50/90 dark:hover:bg-white/[0.04] sm:flex-nowrap sm:gap-4"
              >
                <div className="w-28 shrink-0 text-sm font-medium text-slate-800 dark:text-slate-100">
                  {label}
                  {d.extended ? (
                    <span className="ml-1 text-[10px] font-normal uppercase text-amber-600 dark:text-amber-300">
                      est.
                    </span>
                  ) : null}
                </div>
                {d.icon ? (
                  <img src={iconUrl(d.icon)} alt="" className="h-10 w-10 object-contain" />
                ) : (
                  <span className="flex h-10 w-10 items-center justify-center text-lg opacity-40">—</span>
                )}
                <p className="min-w-0 flex-1 text-sm capitalize text-slate-600 dark:text-slate-400">
                  {d.description}
                </p>
                <div className="flex flex-wrap items-center gap-3 text-xs sm:gap-4 sm:text-sm">
                  <span className="text-slate-600 dark:text-slate-300">
                    {d.min != null && d.max != null ? (
                      <>
                        {formatTemp(d.min, false)} / <span className="font-semibold text-slate-900 dark:text-white">{formatTemp(d.max, false)}</span>
                      </>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    Wind {formatWind(d.windSpeed)}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">Hum {d.humidity ?? '—'}%</span>
                  <span className={`font-semibold ${aqiColorClass(d.aqi)}`}>
                    AQI {d.aqi != null ? `${d.aqi} · ${aqiLabel(d.aqi)}` : '—'}
                  </span>
                  <span className="text-slate-400 dark:text-slate-500">
                    UV {d.uvi != null ? d.uvi.toFixed(1) : '—'}
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

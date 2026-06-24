import { iconUrl } from '../utils/formatters.js'
import { aqiColorClass, aqiLabel } from '../utils/aqi.js'
import { useUnit } from '../context/UnitContext.jsx'

export function HourlyForecastStrip({ slots }) {
  const { formatTemp, formatWind } = useUnit()
  if (!slots?.length) return null
  return (
    <section className="animate-fade-in">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Next 24 hours (hourly)</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          One-hour steps with wind, humidity, rain chance, and AQI when available.
        </p>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-3 pt-1 [-ms-overflow-style:none] [scrollbar-width:thin] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-blue-400/40">
        {slots.map((s) => (
          <div
            key={s.dt}
            className="group min-w-[5.75rem] shrink-0 rounded-2xl border border-slate-200/90 bg-white/80 p-3 text-center shadow-sm backdrop-blur transition duration-200 hover:-translate-y-0.5 hover:border-blue-400/50 hover:shadow-md dark:border-white/10 dark:bg-slate-900/55 dark:hover:border-blue-400/40"
          >
            <p className="text-xs font-semibold text-blue-700 dark:text-blue-200">{s.hourLabel}</p>
            {s.icon ? (
              <img
                src={iconUrl(s.icon)}
                alt=""
                className="mx-auto h-11 w-11 object-contain transition duration-200 group-hover:scale-105"
              />
            ) : null}
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {s.temp != null ? formatTemp(s.temp, false) : '—'}
            </p>
            <p className="mt-1 line-clamp-2 text-[10px] capitalize leading-tight text-slate-500 dark:text-slate-400">
              {s.description || '—'}
            </p>
            <dl className="mt-2 space-y-0.5 text-[10px] text-slate-600 dark:text-slate-400">
              <div className="flex justify-between gap-1">
                <dt>Wind</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-200">
                  {formatWind(s.windSpeed)}
                </dd>
              </div>
              <div className="flex justify-between gap-1">
                <dt>Hum</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-200">{s.humidity ?? '—'}%</dd>
              </div>
              <div className="flex justify-between gap-1">
                <dt>Rain</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-200">{s.pop != null ? `${s.pop}%` : '—'}</dd>
              </div>
              <div className="flex justify-between gap-1">
                <dt>AQI</dt>
                <dd className={`font-semibold ${aqiColorClass(s.aqi)}`}>
                  {s.aqi != null ? `${s.aqi} ${aqiLabel(s.aqi)}` : '—'}
                </dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </section>
  )
}

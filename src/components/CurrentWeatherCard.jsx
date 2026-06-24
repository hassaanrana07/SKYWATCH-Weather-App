import { formatSunTime, iconUrl } from '../utils/formatters.js'
import { aqiColorClass, aqiLabel } from '../utils/aqi.js'
import { WeatherAtmosphere } from './WeatherAtmosphere.jsx'
import { useUnit } from '../context/UnitContext.jsx'

export function CurrentWeatherCard({ data, aqi }) {
  const { formatTemp, formatWind } = useUnit()
  if (!data) return null
  const tz = data.timezone ?? 0
  const city = data.displayName || data.cityName
  const country = data.displayCountry || data.country
  const when = new Date(data.dt * 1000).toLocaleString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <section className="relative overflow-hidden animate-fade-in rounded-2xl border border-slate-200/90 bg-white/80 p-6 shadow-lg shadow-slate-200/40 backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-blue-400/40 hover:shadow-xl dark:border-white/10 dark:bg-slate-900/80 dark:shadow-black/30 dark:hover:border-blue-500/30">
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-30 dark:opacity-40">
        <WeatherAtmosphere weatherMain={data.weatherMain} icon={data.icon} />
      </div>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600/90 dark:text-blue-300/90">
            Live conditions
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-900 sm:text-3xl dark:text-white">
            {city}
            {country ? (
              <span className="text-lg font-normal text-slate-500 dark:text-slate-400">, {country}</span>
            ) : null}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{when}</p>
          <div className="mt-6 flex items-end gap-4">
            <span className="text-6xl font-bold tracking-tight text-slate-900 sm:text-7xl dark:text-white">
              {formatTemp(data.temp, false)}
            </span>
            <div className="pb-2 text-slate-600 dark:text-slate-300">
              <p className="text-sm capitalize text-slate-500 dark:text-slate-400">{data.description}</p>
              <p className="text-sm font-semibold">Feels like {formatTemp(data.feelsLike, true)}</p>
            </div>
          </div>
        </div>
        {data.icon ? (
          <img
            src={iconUrl(data.icon)}
            alt=""
            className="mx-auto h-28 w-28 object-contain drop-shadow-lg transition duration-300 hover:scale-105 lg:mx-0 lg:h-32 lg:w-32"
          />
        ) : null}
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-3 dark:border-white/5 dark:bg-slate-950/40">
          <dt className="text-slate-500 dark:text-slate-500">Air quality</dt>
          <dd className={`font-semibold ${aqiColorClass(aqi)}`}>
            {aqi != null ? `${aqi} · ${aqiLabel(aqi)}` : '—'}
          </dd>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-3 dark:border-white/5 dark:bg-slate-950/40">
          <dt className="text-slate-500 dark:text-slate-500">Humidity</dt>
          <dd className="font-medium text-slate-900 dark:text-white">{data.humidity}%</dd>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-3 dark:border-white/5 dark:bg-slate-950/40">
          <dt className="text-slate-500 dark:text-slate-500">Wind</dt>
          <dd className="font-medium text-slate-900 dark:text-white">
            {formatWind(data.windSpeed)}{' '}
            {data.windDir ? `(${data.windDir})` : ''}
          </dd>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-3 dark:border-white/5 dark:bg-slate-950/40">
          <dt className="text-slate-500 dark:text-slate-500">Visibility</dt>
          <dd className="font-medium text-slate-900 dark:text-white">
            {data.visibility != null ? `${data.visibility.toFixed(1)} km` : '—'}
          </dd>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-3 dark:border-white/5 dark:bg-slate-950/40">
          <dt className="text-slate-500 dark:text-slate-500">Pressure</dt>
          <dd className="font-medium text-slate-900 dark:text-white">{data.pressure ?? '—'} hPa</dd>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-3 dark:border-white/5 dark:bg-slate-950/40">
          <dt className="text-slate-500 dark:text-slate-500">Sunrise</dt>
          <dd className="font-medium text-slate-900 dark:text-white">
            {data.sunrise != null ? formatSunTime(data.sunrise, tz) : '—'}
          </dd>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-3 dark:border-white/5 dark:bg-slate-950/40">
          <dt className="text-slate-500 dark:text-slate-500">Sunset</dt>
          <dd className="font-medium text-slate-900 dark:text-white">
            {data.sunset != null ? formatSunTime(data.sunset, tz) : '—'}
          </dd>
        </div>
      </dl>
    </section>
  )
}

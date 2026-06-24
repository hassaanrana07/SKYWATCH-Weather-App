import { useEffect, useRef, useState } from 'react'
import {
  getCoordinates,
  getForecast5Day,
  getHistoricalWeather,
} from '../services/weatherService.js'
import { localDateKeyFromUnix, ymdLocal } from '../utils/formatters.js'
import { ErrorBanner } from '../components/ErrorBanner.jsx'
import { LoadingSpinner } from '../components/LoadingSpinner.jsx'
import { HistoryHourlyTable } from '../components/HistoryHourlyTable.jsx'
import { HistorySummaryCard } from '../components/HistorySummaryCard.jsx'
import { HistoryPdfButton } from '../components/HistoryPdfButton.jsx'

function localNoonUnix(ymd) {
  const [y, m, d] = ymd.split('-').map(Number)
  return Math.floor(new Date(y, m - 1, d, 12, 0, 0).getTime() / 1000)
}

function dominantCondition(rows) {
  const counts = {}
  for (const r of rows) {
    const k = (r.description || 'unknown').toLowerCase()
    counts[k] = (counts[k] || 0) + 1
  }
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
  return top?.[0] || ''
}

function summarize(rows) {
  const temps = rows.map((r) => r.temp).filter((t) => t != null && !Number.isNaN(t))
  if (!temps.length) return { avg: null, max: null, min: null }
  const sum = temps.reduce((a, b) => a + b, 0)
  return {
    avg: sum / temps.length,
    max: Math.max(...temps),
    min: Math.min(...temps),
  }
}

function forecastYmdBounds(slots) {
  const keys = slots.map((s) => localDateKeyFromUnix(s.dt))
  const sorted = [...new Set(keys)].sort()
  if (!sorted.length) return null
  return { min: sorted[0], max: sorted[sorted.length - 1] }
}

export function HistoryPage() {
  const reportRef = useRef(null)
  const [cityInput, setCityInput] = useState('')
  const [dateInput, setDateInput] = useState(() => ymdLocal())
  const [subCity, setSubCity] = useState('')
  const [subDate, setSubDate] = useState(() => ymdLocal())
  const [requestId, setRequestId] = useState(0)

  const [header, setHeader] = useState(null)
  const [hourly, setHourly] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const q = subCity.trim()
    if (!q) {
      setHeader(null)
      setHourly([])
      setError('')
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError('')
    setDismissed(false)

    ;(async () => {
      try {
        const coords = await getCoordinates(q)
        const today = ymdLocal()
        const isPast = subDate < today

        if (isPast) {
          const dt = localNoonUnix(subDate)
          const hist = await getHistoricalWeather(coords.lat, coords.lon, dt)
          if (cancelled) return
          if (!hist.length) {
            setHeader({ city: coords.name, country: coords.country, date: subDate })
            setHourly([])
            setError(
              'No historical hourly data returned for this date. It may be outside your plan’s history window.'
            )
            return
          }
          setHeader({ city: coords.name, country: coords.country, date: subDate })
          setHourly(hist)
          return
        }

        const five = await getForecast5Day(coords.lat, coords.lon)
        if (cancelled) return
        const bounds = forecastYmdBounds(five)
        if (bounds && (subDate < bounds.min || subDate > bounds.max)) {
          setHeader({ city: coords.name, country: coords.country, date: subDate })
          setHourly([])
          setError(
            `No forecast data for ${subDate}. Available range in the 5-day/3h feed is ${bounds.min} → ${bounds.max}.`
          )
          return
        }
        const daySlots = five.filter((s) => localDateKeyFromUnix(s.dt) === subDate)
        if (!daySlots.length) {
          setHeader({ city: coords.name, country: coords.country, date: subDate })
          setHourly([])
          setError('No hourly slots matched this date in the forecast response.')
          return
        }
        setHeader({ city: coords.name, country: coords.country, date: subDate })
        setHourly(daySlots)
      } catch (e) {
        console.error('HistoryPage', e)
        if (cancelled) return
        setHeader(null)
        setHourly([])
        const msg = e.userMessage || e.message || 'Request failed.'
        const status = e.cause?.response?.status ?? e.response?.status
        if (status === 404 || /not found/i.test(msg)) {
          setError(
            'Historical data is unavailable for this date (often outside OpenWeatherMap’s allowed history range for your API plan).'
          )
        } else {
          setError(msg)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [subCity, subDate, requestId])

  const summary = summarize(hourly)
  const dominant = dominantCondition(hourly)

  const handleSearch = () => {
    setDismissed(false)
    setSubCity(cityInput.trim())
    setSubDate(dateInput)
    setRequestId((v) => v + 1)
  }

  return (
    <div className="space-y-8 text-slate-900 dark:text-white">
      <header>
        <h1 className="text-2xl font-bold sm:text-3xl">Historical weather</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Past days use One Call timemachine; today and future days use the 5-day / 3-hour forecast filtered by date.
        </p>
      </header>

      <div className="rounded-2xl border border-slate-200/90 bg-white/70 dark:border-white/10 dark:bg-slate-900/40 p-4 backdrop-blur sm:flex sm:flex-wrap sm:items-end sm:gap-4">
        <div className="mb-4 flex-1 sm:mb-0">
          <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">City</label>
          <input
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            className="w-full rounded-xl border border-slate-200/90 bg-white px-3 py-2.5 text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/15 dark:border-white/10 dark:bg-slate-950/60 dark:text-white dark:focus:ring-blue-500/20"
            placeholder="Search city"
          />
        </div>
        <div className="mb-4 sm:mb-0">
          <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">Date</label>
          <input
            type="date"
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            className="w-full rounded-xl border border-slate-200/90 bg-white px-3 py-2.5 text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/15 dark:border-white/10 dark:bg-slate-950/60 dark:text-white dark:focus:ring-blue-500/20 sm:w-auto"
          />
        </div>
        <button
          type="button"
          disabled={loading || !cityInput.trim()}
          onClick={handleSearch}
          className="w-full rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          Search
        </button>
      </div>

      {!dismissed && error ? (
        <ErrorBanner message={error} onDismiss={() => setDismissed(true)} />
      ) : null}

      {loading ? <LoadingSpinner label="Loading weather for selected day…" /> : null}

      {!loading && !subCity.trim() ? (
        <div className="rounded-2xl border border-dashed border-slate-300/90 bg-white/60 p-10 text-center text-slate-600 dark:border-white/15 dark:bg-slate-900/30 dark:text-slate-400">
          Enter a city and date, then search to view hourly conditions for that day.
        </div>
      ) : null}

      {header && !loading ? (
        <div ref={reportRef} className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                {header.city}
                {header.country ? <span className="text-slate-500 dark:text-slate-500">, {header.country}</span> : null}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">{header.date}</p>
            </div>
            <HistoryPdfButton
              reportRef={reportRef}
              cityLabel={header.city}
              dateLabel={header.date}
            />
          </div>

          <HistorySummaryCard
            avg={summary.avg}
            max={summary.max}
            min={summary.min}
            dominant={dominant}
          />

          <HistoryHourlyTable rows={hourly} />

          {!hourly.length && !error ? (
            <p className="text-sm text-slate-600 dark:text-slate-500">No hourly rows to display.</p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

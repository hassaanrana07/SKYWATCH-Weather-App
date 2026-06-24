import { useRef, useState } from 'react'
import {
  getAirPollutionForecast,
  getCoordinates,
  getForecast5Day,
  getOneCall,
} from '../services/weatherService.js'
import { buildDailyFrom5Day } from '../utils/forecastAggregate.js'
import { localDateKeyFromUnix, ymdLocal, sanitizeFilenamePart } from '../utils/formatters.js'
import { avgAqiForLocalDay } from '../utils/hourlySeries.js'
import { downloadElementAsPdf } from '../utils/pdfReport.js'

function enumerateDays(fromYmd, toYmd, max = 14) {
  const out = []
  const [fy, fm, fd] = fromYmd.split('-').map(Number)
  const [ty, tm, td] = toYmd.split('-').map(Number)
  const cur = new Date(fy, fm - 1, fd)
  const end = new Date(ty, tm - 1, td)
  if (cur > end) return out
  while (cur <= end && out.length < max) {
    out.push(ymdLocal(cur))
    cur.setDate(cur.getDate() + 1)
  }
  return out
}

export function ReportRangeModal({ open, onClose, cityLabel, defaultCity }) {
  const printRef = useRef(null)
  const [from, setFrom] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() - 6)
    return ymdLocal(d)
  })
  const [to, setTo] = useState(() => ymdLocal())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [rows, setRows] = useState([])

  if (!open) return null

  const handleGenerate = async () => {
    const city = (defaultCity || cityLabel || '').trim()
    if (!city) {
      setError('Select a city on the dashboard first.')
      return
    }
    if (from > to) {
      setError('Start date must be on or before end date.')
      return
    }
    setBusy(true)
    setError('')
    setRows([])
    try {
      const coords = await getCoordinates(city)
      const five = await getForecast5Day(coords.lat, coords.lon)
      let pollution = []
      try {
        pollution = await getAirPollutionForecast(coords.lat, coords.lon)
      } catch {
        /* optional */
      }
      let daily = []
      try {
        const oc = await getOneCall(coords.lat, coords.lon)
        daily = oc.daily || []
      } catch {
        daily = buildDailyFrom5Day(five)
      }

      const byDay = new Map()
      for (const slot of five) {
        const k = localDateKeyFromUnix(slot.dt)
        if (!byDay.has(k)) byDay.set(k, [])
        byDay.get(k).push(slot)
      }
      for (const d of daily) {
        const k = localDateKeyFromUnix(d.dt)
        if (!byDay.has(k)) byDay.set(k, [])
      }

      const keys = enumerateDays(from, to, 14)
      const built = keys.map((key) => {
        const slots = byDay.get(key) || []
        const temps = slots.map((s) => s.temp).filter((t) => t != null)
        const winds = slots.map((s) => s.windSpeed).filter((w) => w != null)
        const hums = slots.map((s) => s.humidity).filter((h) => h != null)
        const dayRow = daily.find((d) => localDateKeyFromUnix(d.dt) === key)
        const aqi = avgAqiForLocalDay(key, pollution)
        return {
          key,
          min: dayRow?.min ?? (temps.length ? Math.min(...temps) : null),
          max: dayRow?.max ?? (temps.length ? Math.max(...temps) : null),
          wind:
            dayRow?.windSpeed ??
            (winds.length ? Math.round((winds.reduce((a, b) => a + b, 0) / winds.length) * 10) / 10 : null),
          hum: dayRow?.humidity ?? (hums.length ? Math.round(hums.reduce((a, b) => a + b, 0) / hums.length) : null),
          aqi,
          summary: dayRow?.description || slots[0]?.description || '—',
        }
      })
      setRows(built)
    } catch (e) {
      console.error(e)
      setError(e.userMessage || e.message || 'Failed to build report.')
    } finally {
      setBusy(false)
    }
  }

  const handlePdf = async () => {
    if (!printRef.current || !rows.length) return
    setBusy(true)
    try {
      const name = sanitizeFilenamePart(cityLabel || defaultCity)
      await downloadElementAsPdf(printRef.current, `SkyWatch_Report_${name}_${from}_${to}.pdf`)
    } catch (e) {
      console.error(e)
      setError('Could not create PDF.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/50 p-4 backdrop-blur-sm sm:items-center">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-slate-900">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Download weather report</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              City: <span className="font-medium text-slate-800 dark:text-slate-200">{defaultCity || cityLabel || '—'}</span>
            </p>
          </div>
          <button
            type="button"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
            aria-label="Close"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm text-slate-600 dark:text-slate-300">
            From
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-slate-900 dark:border-white/10 dark:bg-slate-950 dark:text-white"
            />
          </label>
          <label className="text-sm text-slate-600 dark:text-slate-300">
            To
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-slate-900 dark:border-white/10 dark:bg-slate-950 dark:text-white"
            />
          </label>
        </div>

        {error ? <p className="mt-3 text-sm text-red-600 dark:text-red-300">{error}</p> : null}

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={handleGenerate}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-blue-500 disabled:opacity-50"
          >
            {busy ? 'Working…' : 'Generate preview'}
          </button>
          <button
            type="button"
            disabled={busy || !rows.length}
            onClick={handlePdf}
            className="rounded-xl border border-slate-200/90 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:text-slate-100 dark:hover:bg-white/5"
          >
            Download PDF
          </button>
        </div>

        <div ref={printRef} className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50 p-4 text-sm text-slate-900 dark:border-white/10 dark:bg-slate-950 dark:text-slate-100">
          <p className="mb-2 font-semibold">Summary ({from} → {to})</p>
          {!rows.length ? (
            <p className="text-slate-500 dark:text-slate-400">Generate a preview to see temperature, wind, humidity, AQI, and conditions per day.</p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-white/10 dark:text-slate-400">
                  <th className="py-1 pr-2">Day</th>
                  <th className="py-1 pr-2">Min/Max</th>
                  <th className="py-1 pr-2">Wind</th>
                  <th className="py-1 pr-2">Hum</th>
                  <th className="py-1 pr-2">AQI</th>
                  <th className="py-1">Sky</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.key} className="border-b border-slate-200/70 dark:border-white/5">
                    <td className="py-1 pr-2 font-medium">{r.key}</td>
                    <td className="py-1 pr-2">
                      {r.min != null && r.max != null ? `${Math.round(r.min)}° / ${Math.round(r.max)}°` : '—'}
                    </td>
                    <td className="py-1 pr-2">{r.wind != null ? `${r.wind} m/s` : '—'}</td>
                    <td className="py-1 pr-2">{r.hum != null ? `${r.hum}%` : '—'}</td>
                    <td className="py-1 pr-2">{r.aqi ?? '—'}</td>
                    <td className="py-1 capitalize text-slate-600 dark:text-slate-300">{r.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

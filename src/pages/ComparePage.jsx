import { useState } from 'react'
import { useCompareCity } from '../hooks/useCompareCity.js'
import { CompareCityCard } from '../components/CompareCityCard.jsx'
import { CompareTempChart } from '../components/CompareTempChart.jsx'

function relFor(left, right) {
  if (!left || !right) return null
  const cmp = (a, b) => {
    if (a == null || b == null) return null
    if (a === b) return null
    return a > b ? 'high' : 'low'
  }
  return {
    temp: cmp(left.temp, right.temp),
    hum: cmp(left.humidity, right.humidity),
    wind: cmp(left.windSpeed, right.windSpeed),
  }
}

export function ComparePage() {
  const [inputA, setInputA] = useState('')
  const [inputB, setInputB] = useState('')
  const [subA, setSubA] = useState('')
  const [subB, setSubB] = useState('')
  const [reloadA, setReloadA] = useState(0)
  const [reloadB, setReloadB] = useState(0)

  const a = useCompareCity(subA, reloadA)
  const b = useCompareCity(subB, reloadB)

  const relA = relFor(a.current, b.current)
  const relB = relFor(b.current, a.current)

  const tempsA = a.forecast.slice(0, 8).map((x) => x.temp)
  const tempsB = b.forecast.slice(0, 8).map((x) => x.temp)

  return (
    <div className="space-y-8 text-slate-900 dark:text-white">
      <header>
        <h1 className="text-2xl font-bold sm:text-3xl">Compare cities</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Search two cities side by side with quick metric highlights and a 24h temperature trace.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/90 bg-white/70 dark:border-white/10 dark:bg-slate-900/40 p-4 backdrop-blur">
          <label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">City A</label>
          <div className="flex gap-2">
            <input
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
              placeholder="e.g. London"
              className="flex-1 rounded-xl border border-slate-200/90 bg-white px-3 py-2.5 text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/15 dark:border-white/10 dark:bg-slate-950/60 dark:text-white dark:focus:ring-blue-500/20"
            />
            <button
              type="button"
              disabled={a.loading}
              onClick={() => {
                setSubA(inputA.trim())
                setReloadA((x) => x + 1)
              }}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Search
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white/70 dark:border-white/10 dark:bg-slate-900/40 p-4 backdrop-blur">
          <label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">City B</label>
          <div className="flex gap-2">
            <input
              value={inputB}
              onChange={(e) => setInputB(e.target.value)}
              placeholder="e.g. Tokyo"
              className="flex-1 rounded-xl border border-slate-200/90 bg-white px-3 py-2.5 text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/15 dark:border-white/10 dark:bg-slate-950/60 dark:text-white dark:focus:ring-blue-500/20"
            />
            <button
              type="button"
              disabled={b.loading}
              onClick={() => {
                setSubB(inputB.trim())
                setReloadB((x) => x + 1)
              }}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Search
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6 md:flex-row">
        <CompareCityCard title="City A" current={a.current} loading={a.loading} error={a.error} rel={relA} />
        <CompareCityCard title="City B" current={b.current} loading={b.loading} error={b.error} rel={relB} />
      </div>

      <CompareTempChart
        seriesA={tempsA}
        seriesB={tempsB}
        labelA={a.current?.displayName || subA || 'City A'}
        labelB={b.current?.displayName || subB || 'City B'}
      />
    </div>
  )
}

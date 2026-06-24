import { useUnit } from '../context/UnitContext.jsx'

export function SettingsPage() {
  const { unit, setUnit } = useUnit()

  const handleUnitChange = (newUnit) => {
    setUnit(newUnit)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 pt-6 pb-12 sm:px-6 animate-fade-in">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Settings</h1>

      <div className="space-y-6">


        {/* Unit Settings */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/80">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">Unit Preferences</h2>
          <div className="space-y-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Choose your preferred system of measurement for temperatures, wind speeds, and other metrics.
            </p>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => handleUnitChange('metric')}
                className={`flex-1 rounded-xl border p-4 text-center transition duration-200 ${
                  unit === 'metric'
                    ? 'border-blue-500 bg-blue-500/10 font-semibold text-blue-700 dark:text-blue-300'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
                }`}
              >
                <div className="text-lg">°C, m/s</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Metric System</div>
              </button>
              <button
                type="button"
                onClick={() => handleUnitChange('imperial')}
                className={`flex-1 rounded-xl border p-4 text-center transition duration-200 ${
                  unit === 'imperial'
                    ? 'border-blue-500 bg-blue-500/10 font-semibold text-blue-700 dark:text-blue-300'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
                }`}
              >
                <div className="text-lg">°F, mph</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Imperial System</div>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}


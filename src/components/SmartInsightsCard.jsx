import { getWeatherRecommendation } from '../utils/recommendations.js'

export function SmartInsightsCard({ weather, aqi }) {
  if (!weather) return null

  const { apparel, activity, checklist, badgeText, badgeColor } = getWeatherRecommendation({
    temp: weather.temp, // always parsed as metric/celsius from service
    description: weather.description,
    humidity: weather.humidity,
    windSpeed: weather.windSpeed,
    aqi: aqi,
  })

  return (
    <section className="animate-fade-in rounded-2xl border border-slate-200/90 bg-white/80 p-6 shadow-lg shadow-slate-200/40 backdrop-blur-xl transition duration-300 hover:border-blue-400/40 dark:border-white/10 dark:bg-slate-900/80 dark:shadow-black/30 dark:hover:border-blue-500/30">
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-white/5">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Smart Insights</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Personalized clothing, activities, and safety checklists.</p>
        </div>
        <span className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider ${badgeColor}`}>
          {badgeText}
        </span>
      </div>

      <div className="mt-5 grid gap-6 md:grid-cols-3">
        {/* Apparel Section */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
            <span className="text-xl">👕</span>
            <h4 className="text-sm font-semibold uppercase tracking-wider">Suggested Wear</h4>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {apparel || 'No clothing recommendations for these coordinates.'}
          </p>
        </div>

        {/* Activity Section */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <span className="text-xl">🏃</span>
            <h4 className="text-sm font-semibold uppercase tracking-wider">Outdoor Activities</h4>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {activity || 'No activity recommendations.'}
          </p>
        </div>

        {/* Safety & Checklist Section */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <span className="text-xl">📋</span>
            <h4 className="text-sm font-semibold uppercase tracking-wider">Daily Checklist</h4>
          </div>
          <ul className="space-y-1.5">
            {checklist.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                <span className="text-blue-500 mt-0.5">•</span>
                <span className="leading-relaxed">{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

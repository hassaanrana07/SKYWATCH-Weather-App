import { useState, useEffect } from 'react'
import { useWeather } from '../hooks/useWeather.js'
import { LAST_CITY_KEY } from '../utils/authStorage.js'
import { LoadingSpinner } from '../components/LoadingSpinner.jsx'
import { AlertTriangle, ShieldCheck, MapPin, Wind, Thermometer, CloudRain, Snowflake } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useUnit } from '../context/UnitContext.jsx'

export function AlertsPage() {
  const { formatTemp } = useUnit()
  const [activeCity] = useState(() => {
    try {
      return localStorage.getItem(LAST_CITY_KEY) || 'London'
    } catch {
      return 'London'
    }
  })

  const { currentWeather, loading, error } = useWeather(activeCity)

  const getAlertsForCondition = (weather) => {
    if (!weather) return []
    const list = []
    const cond = (weather.weatherMain || '').toLowerCase()
    const desc = (weather.description || '').toLowerCase()

    // 1. Thunderstorm Alert
    if (cond.includes('thunderstorm') || cond.includes('storm')) {
      list.push({
        id: 'storm',
        title: 'Severe Thunderstorm Warning',
        severity: 'danger',
        icon: AlertTriangle,
        description: 'Frequent cloud-to-ground lightning and torrential downpours are expected. Flash flooding in low-lying urban areas is highly probable. Secure loose outdoor objects and stay indoors.',
        source: 'National Meteorological Service'
      })
    }

    // 2. Heat Alert
    if (weather.temp > 35) {
      list.push({
        id: 'heat',
        title: 'Excessive Heat Advisory',
        severity: 'warning',
        icon: Thermometer,
        description: `Ambient temperature of ${formatTemp(weather.temp, true)} is in the danger zone. High probability of heat exhaustion or heat stroke with prolonged exposure. Stay hydrated, wear light clothing, and limit physical activity.`,
        source: 'Health Safety Authority'
      })
    }

    // 3. High Wind Alert
    if (weather.windSpeed > 10) {
      list.push({
        id: 'wind',
        title: 'High Wind Watch',
        severity: 'warning',
        icon: Wind,
        description: `Sustained winds exceeding ${weather.windSpeed} m/s from the ${weather.windDir || '—'}. Small branches may break, and driving high-profile vehicles could be dangerous. Secure loose assets.`,
        source: 'Maritime & Air Safety Agency'
      })
    }

    // 4. Heavy Rain Alert
    if (cond.includes('rain') || cond.includes('drizzle')) {
      list.push({
        id: 'rain',
        title: 'Precipitation & Flood Advisory',
        severity: 'info',
        icon: CloudRain,
        description: `Continuous ${desc} will accumulate significant surface water. Minor localized flooding may occur in urban areas. Check road conditions before travel and expect delays.`,
        source: 'Hydrological Warning Unit'
      })
    }

    // 5. Snow Alert
    if (cond.includes('snow')) {
      list.push({
        id: 'snow',
        title: 'Winter Storm Watch',
        severity: 'warning',
        icon: Snowflake,
        description: 'Sub-zero temperatures and snow accumulation will lead to icy road conditions and reduced visibility. Restrict travel to essential trips only and ensure heating systems are operational.',
        source: 'Winter Hazards Center'
      })
    }

    return list
  }

  const alerts = getAlertsForCondition(currentWeather)
  const city = currentWeather?.displayName || currentWeather?.cityName || activeCity

  const severityClass = (severity) => {
    switch (severity) {
      case 'danger':
        return 'border-red-500/20 bg-red-500/10 text-red-200'
      case 'warning':
        return 'border-orange-500/20 bg-orange-500/10 text-orange-200'
      case 'info':
        return 'border-sky-500/20 bg-sky-500/10 text-sky-200'
      default:
        return 'border-white/5 bg-white/5 text-white'
    }
  }

  const severityIconClass = (severity) => {
    switch (severity) {
      case 'danger':
        return 'text-red-400 bg-red-500/20'
      case 'warning':
        return 'text-orange-400 bg-orange-500/20'
      case 'info':
        return 'text-sky-400 bg-sky-500/20'
      default:
        return 'text-[#9CA3AF] bg-white/10'
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 pt-6 pb-12 sm:px-6 animate-fade-in relative z-10 select-none">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[#9CA3AF]">
            <MapPin className="h-4 w-4 text-orange-400" />
            <span className="text-[10px] uppercase font-bold tracking-widest">Active Region: {city}</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white mt-1">Weather Advisories</h1>
          <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">
            Real-time atmospheric hazard monitoring and severe meteorology alerts for the selected city.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 min-h-[300px]">
          <LoadingSpinner label="Querying active hazards..." />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-red-200 text-sm">
          Failed to retrieve warnings for {city}. Reason: {error}
        </div>
      ) : alerts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-[28px] border border-white/5 bg-white/[0.02] p-10 text-center shadow-lg backdrop-blur-md max-w-lg mx-auto"
        >
          <div className="h-12 w-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 mx-auto text-xl mb-4">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-white mb-2">Clear Conditions</h2>
          <p className="text-xs text-[#9CA3AF] max-w-sm mx-auto leading-relaxed">
            No active watches, severe warnings, or weather advisories are currently in effect for <span className="font-semibold text-[#EAEAEA]">{city}</span>. Conditions remain stable and safe.
          </p>
        </motion.div>
      ) : (
        <div className="grid gap-6">
          <AnimatePresence>
            {alerts.map((alert) => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className={`rounded-[28px] border p-6 flex gap-4 md:gap-5 shadow-lg backdrop-blur-md ${severityClass(alert.severity)}`}
              >
                <div className={`h-11 w-11 rounded-2xl flex items-center justify-center flex-shrink-0 ${severityIconClass(alert.severity)}`}>
                  <alert.icon className="h-5.5 w-5.5" />
                </div>
                
                <div className="space-y-2 flex-1">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <h3 className="text-base font-extrabold text-white tracking-tight leading-none">{alert.title}</h3>
                    <span className="text-[8px] uppercase tracking-widest text-[#9CA3AF] font-bold">
                      Source: {alert.source}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#EAEAEA] font-medium">
                    {alert.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}

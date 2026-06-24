import { aqiLabel, aqiColorClass } from '../utils/aqi.js'

export function AirQualityCard({ aqi, components }) {
  if (aqi == null) return null

  // Map 1-5 scale to 0-100% position on the gradient slider
  const positionPercent = ((aqi - 1) / 4) * 100

  const descriptionMap = {
    1: 'Clean air. Perfect for outdoor activities.',
    2: 'Acceptable air. Minimal risk for most people.',
    3: 'Moderate pollution. Sensitive groups should take precautions.',
    4: 'Unhealthy air. Avoid prolonged outdoor activities.',
    5: 'Hazardous air. Stay indoors and protect your health.',
  }

  return (
    <div className="glass-card rounded-2xl p-4 flex flex-col gap-4 text-white">
      <div className="flex justify-between items-center">
        <span className="text-[10px] uppercase font-bold tracking-widest text-[#9CA3AF]">
          Air Quality
        </span>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full bg-white/5 border border-white/10 ${aqiColorClass(aqi)}`}>
          AQI {aqi} · {aqiLabel(aqi)}
        </span>
      </div>

      <div className="space-y-3">
        <p className="text-sm font-medium text-[#EAEAEA]">
          {descriptionMap[aqi] || 'Air quality index information.'}
        </p>

        {/* Gradient Slider Bar */}
        <div className="relative mt-2 h-2 w-full rounded-full bg-gradient-to-r from-emerald-500 via-yellow-400 to-red-500">
          {/* Slider Cursor */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3.5 w-3.5 rounded-full border-2 border-[#151719] bg-white shadow-md transition-all duration-700 ease-out"
            style={{ left: `${positionPercent}%` }}
          />
        </div>
      </div>

      {components && (
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 pt-3 border-t border-white/5 text-[11px] text-[#9CA3AF]">
          <div className="flex justify-between">
            <span>PM2.5</span>
            <span className="font-semibold text-white">{components.pm2_5?.toFixed(1)} µg/m³</span>
          </div>
          <div className="flex justify-between">
            <span>PM10</span>
            <span className="font-semibold text-white">{components.pm10?.toFixed(1)} µg/m³</span>
          </div>
          <div className="flex justify-between">
            <span>NO₂</span>
            <span className="font-semibold text-white">{components.no2?.toFixed(1)} µg/m³</span>
          </div>
          <div className="flex justify-between">
            <span>O₃</span>
            <span className="font-semibold text-white">{components.o3?.toFixed(1)} µg/m³</span>
          </div>
        </div>
      )}
    </div>
  )
}

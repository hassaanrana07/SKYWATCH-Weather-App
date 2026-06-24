import { motion } from 'framer-motion'
import { Calendar, ChevronDown } from 'lucide-react'
import { ForecastCard } from './ForecastCard.jsx'
import { useUnit } from '../context/UnitContext.jsx'

const WEATHER_BG_MAP = {
  Thunderstorm: 'https://images.unsplash.com/photo-1561553873-e8491a564fd0?auto=format&fit=crop&w=1200&q=80',
  Drizzle: 'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?auto=format&fit=crop&w=1200&q=80',
  Rain: 'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?auto=format&fit=crop&w=1200&q=80',
  Snow: 'https://images.unsplash.com/photo-1483921020237-2ff51e8e4b22?auto=format&fit=crop&w=1200&q=80',
  Clear: 'https://images.unsplash.com/photo-1504370805625-d32c54b16100?auto=format&fit=crop&w=1200&q=80',
  Clouds: 'https://images.unsplash.com/photo-1501630834273-4b5604d2ee31?auto=format&fit=crop&w=1200&q=80',
  Atmosphere: 'https://images.unsplash.com/photo-1485236715568-ddc5ee6ca227?auto=format&fit=crop&w=1200&q=80',
}

const WEATHER_BG_MAP_NIGHT = {
  Thunderstorm: 'https://images.unsplash.com/photo-1472148439583-1f4cf81b80e0?auto=format&fit=crop&w=1200&q=80',
  Drizzle: 'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?auto=format&fit=crop&w=1200&q=80',
  Rain: 'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?auto=format&fit=crop&w=1200&q=80',
  Snow: 'https://images.unsplash.com/photo-1478265409131-1f65c88f965c?auto=format&fit=crop&w=1200&q=80',
  Clear: 'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=1200&q=80',
  Clouds: 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=1200&q=80',
  Atmosphere: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=1200&q=80',
}

export function WeatherHero({ data, dailyForecast, onSeeDetails }) {
  const { formatTemp, formatWind } = useUnit()
  if (!data) return null

  // Client-side day/night check (using sunrise/sunset if available)
  const getIsDay = () => {
    if (data.sunrise && data.sunset) {
      const now = Math.floor(Date.now() / 1000)
      return now >= data.sunrise && now < data.sunset
    }
    const currentHour = new Date().getHours()
    return currentHour >= 6 && currentHour < 18
  }
  const isDay = getIsDay()

  // Resolve background image based on main type and day/night state
  const mainType = data.weatherMain || 'Clear'
  const bgImage = isDay
    ? (WEATHER_BG_MAP[mainType] || WEATHER_BG_MAP['Clear'])
    : (WEATHER_BG_MAP_NIGHT[mainType] || WEATHER_BG_MAP_NIGHT['Clear'])

  const dateString = new Date(data.dt * 1000).toLocaleString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })

  // Large conditional text title
  const title = mainType === 'Clear'
    ? (isDay ? 'Clear & Sunny' : 'Clear & Starry')
    : `${mainType} with ${data.description}`

  return (
    <div className="relative rounded-[20px] overflow-hidden border border-white/[0.08] bg-white/[0.05] h-[480px] lg:h-[510px] w-full flex flex-col justify-between p-5 select-none group">
      
      {/* Background Image & Ambient Blur Overlay */}
      <div className="absolute inset-0 z-0 overflow-hidden rounded-[20px]">
        <motion.img
          initial={{ scale: 1.12 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.8, ease: 'easeOut' }}
          whileHover={{ scale: 1.025 }}
          src={bgImage}
          alt={mainType}
          className="w-full h-full object-cover transition-transform duration-1000 ease-out"
        />
        {/* Dark Vignettes for typography visibility */}
        <div className={`absolute inset-0 bg-gradient-to-t ${isDay ? 'from-[#111315] via-[#111315]/40' : 'from-[#0b0c0e] via-[#0b0c0e]/60'} to-transparent`} />
        <div className={`absolute inset-0 bg-gradient-to-r ${isDay ? 'from-[#111315]/75' : 'from-[#0b0c0e]/85'} via-transparent to-[#111315]/30`} />
      </div>

      {/* Top Header Bar */}
      <div className="relative z-10 flex justify-between items-center w-full">
        <div className="flex items-center gap-2 bg-[#111315]/40 border border-white/5 rounded-full px-4.5 py-2 backdrop-blur-md text-xs font-semibold">
          <Calendar className="h-3.5 w-3.5 text-[#FF9F43]" />
          <span>{dateString}</span>
        </div>

        {onSeeDetails && (
          <motion.button
            whileHover={{ scale: 1.04, backgroundColor: 'rgba(255, 255, 255, 0.12)' }}
            whileTap={{ scale: 0.96 }}
            onClick={onSeeDetails}
            className="flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-full px-4.5 py-2 backdrop-blur-md text-[10px] font-bold text-white tracking-widest cursor-pointer transition-all duration-300 shadow-sm"
          >
            <span>SEE DETAILS</span>
            <ChevronDown className="h-3.5 w-3.5 text-[#FFD166] animate-bounce" />
          </motion.button>
        )}
      </div>

      {/* Weather Info & Main Title */}
      <div className="relative z-10 mt-auto mb-6 max-w-xl text-left">
        <span className="text-[9px] uppercase font-bold tracking-widest text-[#FF9F43] bg-[#FF9F43]/15 px-2.5 py-1 rounded-md border border-[#FF9F43]/20">
          {mainType}
        </span>
        <h1 className="mt-3 text-4xl lg:text-[52px] font-black tracking-tight leading-tight text-white capitalize drop-shadow-md">
          {title}
        </h1>
        <p className="mt-2 text-xs text-[#EAEAEA] font-medium leading-relaxed drop-shadow-sm max-w-md">
          The temperature is currently {formatTemp(data.temp, true)} with winds gusting at {formatWind(data.windSpeed || 0)}. Expect {data.description} throughout the region today.
        </p>
      </div>

      {/* Bottom Timeline */}
      <div className="relative z-10 w-full pt-4 border-t border-white/10">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#9CA3AF]">
            7-Day Forecast
          </span>
        </div>
        
        {/* Horizontal Timeline Scroller */}
        <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
          {dailyForecast.slice(0, 7).map((day, idx) => {
            const dayName = new Date(day.dt * 1000).toLocaleString(undefined, { weekday: 'short' })
            const maxVal = day.max != null ? Math.round(day.max) : null
            const minVal = day.min != null ? Math.round(day.min) : null
            const tempRange = maxVal != null && minVal != null ? `${maxVal}° / ${minVal}°` : '—'
            const iconToUse = (idx === 0 && !isDay && day.icon) ? day.icon.replace('d', 'n') : day.icon
            return (
              <ForecastCard
                key={day.dt}
                time={dayName}
                temp={tempRange}
                icon={iconToUse}
                isActive={idx === 0}
                tempVal={day.max}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}

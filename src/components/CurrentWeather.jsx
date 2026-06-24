import { useEffect, useState } from 'react'
import { WeatherIcon } from './WeatherIcon.jsx'
import { useUnit } from '../context/UnitContext.jsx'
import { Calendar, Clock, MapPin } from 'lucide-react'

export function CurrentWeather({ data }) {
  const { formatTemp } = useUnit()
  const [localTime, setLocalTime] = useState(new Date())

  const tzOffset = data?.timezone ?? 0

  useEffect(() => {
    const updateTime = () => {
      // Calculate UTC time, then apply timezone offset
      const utc = Date.now() + new Date().getTimezoneOffset() * 60000
      setLocalTime(new Date(utc + tzOffset * 1000))
    }

    updateTime()
    const interval = setInterval(updateTime, 1000)
    return () => clearInterval(interval)
  }, [tzOffset])

  if (!data) return null

  const city = data.displayName || data.cityName
  const country = data.displayCountry || data.country

  const formattedDate = localTime.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  const formattedTime = localTime.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  })

  return (
    <div className="glass-card rounded-[28px] p-5 text-white relative overflow-hidden flex flex-col select-none border border-white/5">
      {/* Top Section: Location Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#9CA3AF]">
            <MapPin className="h-4 w-4 text-orange-400" />
            <span className="text-[10px] uppercase font-bold tracking-widest">Live Conditions</span>
          </div>
          <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20 font-bold tracking-wider">
            REAL-TIME
          </span>
        </div>

        <div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            {city}
            {country && <span className="text-lg font-normal text-[#9CA3AF] ml-1">, {country}</span>}
          </h2>
          
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-3 text-xs text-[#9CA3AF] font-bold">
            <div className="flex items-center gap-1.5 bg-white/5 border border-white/5 rounded-lg px-2.5 py-1">
              <Calendar className="h-3.5 w-3.5 text-[#FF9F43]" />
              <span>{formattedDate}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/5 border border-white/5 rounded-lg px-2.5 py-1">
              <Clock className="h-3.5 w-3.5 text-sky-400" />
              <span className="tabular-nums">{formattedTime}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Temperature and Icon Display */}
      <div className="my-4 flex items-center justify-between gap-4 py-3 border-t border-b border-white/5">
        <div>
          <div className="flex items-start">
            <span className="text-6xl sm:text-7xl font-black tracking-tighter text-white">
              {formatTemp(data.temp, false)}
            </span>
            <span className="text-3xl font-bold text-[#FF9F43] mt-1">°</span>
          </div>
          <div className="mt-1.5">
            <p className="text-sm font-extrabold capitalize text-white">{data.description}</p>
            <p className="text-xs text-[#9CA3AF] mt-0.5">Feels like {formatTemp(data.feelsLike, true)}</p>
          </div>
        </div>
        
        <div className="flex items-center justify-center p-3 rounded-2xl bg-white/5 border border-white/5">
          <WeatherIcon 
            condition={data.weatherMain} 
            iconCode={data.icon} 
            className="h-16 w-16 text-white" 
          />
        </div>
      </div>

      {/* Summary Description Box */}
      <div>
        <p className="text-xs text-[#9CA3AF] leading-relaxed italic">
          Currently experiencing {data.description}. Temperatures are hovering around {formatTemp(data.temp, true)} with humidity levels at {data.humidity}%.
        </p>
      </div>
    </div>
  )
}

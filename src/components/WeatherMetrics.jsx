import { motion } from 'framer-motion'
import { Wind, Droplets, Eye, Gauge, Cloud, Sun } from 'lucide-react'
import { useUnit } from '../context/UnitContext.jsx'

export function WeatherMetrics({ data, keys }) {
  const { formatWind } = useUnit()
  if (!data) return null

  // Calculate simulated UV Index if not present in payload
  const getUVIndex = (weather) => {
    if (weather.uvi != null) return weather.uvi
    const now = Math.floor(Date.now() / 1000)
    if (!weather.sunrise || !weather.sunset || now < weather.sunrise || now > weather.sunset) {
      return 0 // Night
    }
    const duration = weather.sunset - weather.sunrise
    const noon = weather.sunrise + duration / 2
    const elapsed = Math.abs(now - noon)
    const normDist = Math.min(1, elapsed / (duration / 2))
    const baseUV = 7.5 // Peak UV
    const cloudFactor = 1 - (weather.clouds ?? 0) / 100 * 0.65
    const uvVal = baseUV * cloudFactor * Math.cos((normDist * Math.PI) / 2)
    return Math.round(uvVal * 10) / 10
  }

  const uvi = getUVIndex(data)

  const getUvCategory = (val) => {
    if (val <= 2) return { label: 'Low', color: 'text-emerald-400' }
    if (val <= 5) return { label: 'Mod', color: 'text-amber-300' }
    if (val <= 7) return { label: 'High', color: 'text-orange-400' }
    return { label: 'Very High', color: 'text-red-400' }
  }

  const uvCat = getUvCategory(uvi)

  // Spacing variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  }

  const cardClass = "bg-white/[0.05] border border-white/[0.08] rounded-[20px] p-5 flex flex-col justify-between h-[125px] text-white relative overflow-hidden group select-none transition duration-300"
  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
  }

  const allItems = {
    wind: (
      <motion.div key="wind" variants={itemVariants} className={cardClass}>
        <div className="flex justify-between items-center text-[#9CA3AF]">
          <span className="text-[10px] uppercase font-bold tracking-widest">Wind</span>
          <Wind className="h-4 w-4 text-sky-400 group-hover:rotate-12 transition-transform duration-300" />
        </div>
        <div className="mt-2.5">
          <p className="text-xl font-bold tracking-tight text-white leading-normal">{formatWind(data.windSpeed)}</p>
          <p className="text-[9px] text-[#9CA3AF] uppercase font-bold tracking-wide mt-1">
            Direction: <span className="text-white">{data.windDir ? `${data.windDir} (${data.windDeg}°)` : '—'}</span>
          </p>
        </div>
      </motion.div>
    ),
    humidity: (
      <motion.div key="humidity" variants={itemVariants} className={cardClass}>
        <div className="flex justify-between items-center text-[#9CA3AF]">
          <span className="text-[10px] uppercase font-bold tracking-widest">Humidity</span>
          <Droplets className="h-4 w-4 text-blue-400 group-hover:scale-105 transition-transform duration-300" />
        </div>
        <div className="mt-2.5">
          <p className="text-xl font-bold tracking-tight text-white leading-normal">{data.humidity}%</p>
          <div className="relative mt-2 h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
            <div 
              className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-blue-500 to-sky-400 shadow-[0_0_8px_rgba(59,130,246,0.5)] transition-all duration-1000" 
              style={{ width: `${data.humidity}%` }}
            />
          </div>
        </div>
      </motion.div>
    ),
    visibility: (
      <motion.div key="visibility" variants={itemVariants} className={cardClass}>
        <div className="flex justify-between items-center text-[#9CA3AF]">
          <span className="text-[10px] uppercase font-bold tracking-widest">Visibility</span>
          <Eye className="h-4 w-4 text-emerald-400 group-hover:scale-105 transition-transform duration-300" />
        </div>
        <div className="mt-2.5">
          <p className="text-xl font-bold tracking-tight text-white leading-normal">
            {data.visibility != null ? `${data.visibility.toFixed(1)} km` : '—'}
          </p>
          <p className="text-[9px] text-[#9CA3AF] uppercase font-bold tracking-wide mt-1">
            {data.visibility >= 8 ? 'Clear View' : data.visibility >= 4 ? 'Moderate Haze' : 'Dense Fog'}
          </p>
        </div>
      </motion.div>
    ),
    pressure: (
      <motion.div key="pressure" variants={itemVariants} className={cardClass}>
        <div className="flex justify-between items-center text-[#9CA3AF]">
          <span className="text-[10px] uppercase font-bold tracking-widest">Pressure</span>
          <Gauge className="h-4 w-4 text-purple-400 group-hover:scale-105 transition-transform duration-300" />
        </div>
        <div className="mt-2.5">
          <p className="text-xl font-bold tracking-tight text-white leading-normal">{data.pressure ?? '—'} hPa</p>
          <p className="text-[9px] text-[#9CA3AF] uppercase font-bold tracking-wide mt-1">
            {data.pressure > 1013 ? 'High system' : data.pressure < 1009 ? 'Low system' : 'Standard'}
          </p>
        </div>
      </motion.div>
    ),
    clouds: (
      <motion.div key="clouds" variants={itemVariants} className={cardClass}>
        <div className="flex justify-between items-center text-[#9CA3AF]">
          <span className="text-[10px] uppercase font-bold tracking-widest">Clouds</span>
          <Cloud className="h-4 w-4 text-[#EAEAEA] group-hover:scale-105 transition-transform duration-300" />
        </div>
        <div className="mt-2.5">
          <p className="text-xl font-bold tracking-tight text-white leading-normal">{data.clouds ?? 0}%</p>
          <p className="text-[9px] text-[#9CA3AF] uppercase font-bold tracking-wide mt-1">
            {data.clouds >= 80 ? 'Overcast' : data.clouds >= 50 ? 'Broken' : data.clouds >= 20 ? 'Scattered' : 'Clear Sky'}
          </p>
        </div>
      </motion.div>
    ),
    uvi: (
      <motion.div key="uvi" variants={itemVariants} className={cardClass}>
        <div className="flex justify-between items-center text-[#9CA3AF]">
          <span className="text-[10px] uppercase font-bold tracking-widest">UV Index</span>
          <Sun className="h-4 w-4 text-amber-400 group-hover:scale-105 transition-transform duration-300" />
        </div>
        <div className="mt-2.5">
          <p className="text-xl font-bold tracking-tight text-white leading-normal">
            {uvi} <span className={`text-[10px] ml-1 font-bold ${uvCat.color}`}>{uvCat.label}</span>
          </p>
          <div className="relative mt-2 h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
            <div 
              className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-300 to-red-500 shadow-[0_0_8px_rgba(251,191,36,0.5)] transition-all duration-1000" 
              style={{ width: `${Math.min(100, (uvi / 11) * 100)}%` }}
            />
          </div>
        </div>
      </motion.div>
    ),
  }

  if (keys) {
    return (
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-5"
      >
        {keys.map((key) => allItems[key])}
      </motion.div>
    )
  }

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 gap-4"
    >
      {Object.values(allItems)}
    </motion.div>
  )
}

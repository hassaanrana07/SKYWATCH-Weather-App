import { motion } from 'framer-motion'
import { Thermometer, Droplet, Wind, CloudRain, Sunrise, Sunset } from 'lucide-react'
import { useUnit } from '../context/UnitContext.jsx'
import { formatSunTime } from '../utils/formatters.js'

export function DetailedMetrics({ data }) {
  const { formatTemp, formatWind } = useUnit()
  if (!data) return null

  const temp = data.temp
  const humidity = data.humidity

  const getDewPoint = (t, rh) => {
    if (t == null || rh == null) return null
    const a = 17.625
    const b = 243.04
    const alpha = ((a * t) / (b + t)) + Math.log(rh / 100)
    const dewPoint = (b * alpha) / (a - alpha)
    return dewPoint
  }

  const dewPoint = getDewPoint(temp, humidity)
  const gustVal = data.windGust != null ? formatWind(data.windGust) : formatWind(data.windSpeed * 1.2)
  const rainVal = data.rainToday != null ? `${data.rainToday.toFixed(1)} mm` : '0 mm'

  const tz = data.timezone ?? 0
  const sunriseTime = data.sunrise != null ? formatSunTime(data.sunrise, tz) : '—'
  const sunsetTime = data.sunset != null ? formatSunTime(data.sunset, tz) : '—'

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
  }

  const cardStyle = "bg-white/[0.03] border border-white/5 rounded-xl p-4 flex flex-col justify-between h-[100px] text-white relative overflow-hidden group select-none transition duration-300 hover:border-white/10 hover:bg-white/[0.05]"

  const metrics = [
    {
      label: 'Feels Like',
      value: formatTemp(data.feelsLike, true),
      icon: Thermometer,
      iconColor: 'text-[#FF9F43]'
    },
    {
      label: 'Dew Point',
      value: dewPoint != null ? formatTemp(dewPoint, true) : '—',
      icon: Droplet,
      iconColor: 'text-blue-400'
    },
    {
      label: 'Wind Gust',
      value: gustVal,
      icon: Wind,
      iconColor: 'text-sky-400'
    },
    {
      label: 'Rain Today',
      value: rainVal,
      icon: CloudRain,
      iconColor: 'text-sky-400'
    },
    {
      label: 'Sunrise',
      value: sunriseTime,
      icon: Sunrise,
      iconColor: 'text-amber-300'
    },
    {
      label: 'Sunset',
      value: sunsetTime,
      icon: Sunset,
      iconColor: 'text-orange-400'
    }
  ]

  return (
    <div className="bg-white/[0.05] border border-white/[0.08] rounded-[20px] p-5 text-white select-none w-full">
      <div className="flex items-center justify-between mb-4">
        <span className="text-[10px] uppercase font-bold tracking-widest text-[#9CA3AF]">
          Detailed Metrics
        </span>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
      >
        {metrics.map((item, idx) => (
          <motion.div key={idx} variants={itemVariants} className={cardStyle}>
            <div className="flex justify-between items-center text-[#9CA3AF]">
              <span className="text-[9px] uppercase font-bold tracking-wider">{item.label}</span>
              <item.icon className={`h-4 w-4 ${item.iconColor} group-hover:scale-110 transition-transform duration-300`} />
            </div>
            <div className="mt-2">
              <p className="text-base font-extrabold tracking-tight text-white">{item.value}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}

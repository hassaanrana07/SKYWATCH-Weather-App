import { motion } from 'framer-motion'
import { iconUrl } from '../utils/formatters.js'

export function ForecastCard({ time, temp, icon, isActive, tempVal }) {
  // Determine colored underline indicator based on temperature value
  let indicatorColor = 'bg-sky-400' // Cold
  if (tempVal != null) {
    if (tempVal > 30) {
      indicatorColor = 'bg-gradient-to-r from-amber-500 to-red-500' // Very hot
    } else if (tempVal > 20) {
      indicatorColor = 'bg-gradient-to-r from-yellow-400 to-orange-400' // Warm
    } else if (tempVal > 10) {
      indicatorColor = 'bg-emerald-400' // Mild
    }
  }

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.05 }}
      whileTap={{ scale: 0.98 }}
      className={`relative flex flex-col items-center justify-between rounded-[20px] p-4 flex-1 min-w-[100px] max-w-[125px] text-center transition-all duration-300 select-none ${
        isActive
          ? 'border-white/20 bg-white/10 shadow-lg shadow-white/5'
          : 'border-white/5 bg-white/[0.02] hover:border-white/10 hover:bg-white/[0.05]'
      }`}
    >
      <span className="text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider">{time}</span>
      
      {icon ? (
        <img
          src={iconUrl(icon)}
          alt=""
          className="h-12 w-12 my-1 object-contain drop-shadow-md select-none pointer-events-none"
        />
      ) : (
        <div className="h-12 w-12 my-1" />
      )}
      
      <span className="text-sm font-extrabold text-white tracking-tight">{temp}</span>
      
      {/* Small Colored Underline Indicator */}
      <div className={`absolute bottom-2 left-1/2 -translate-x-1/2 h-1 w-6 rounded-full ${indicatorColor}`} />
    </motion.div>
  )
}

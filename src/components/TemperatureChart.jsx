import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts'

export function TemperatureChart({ data, unit }) {
  if (!data || data.length === 0) return null

  // Process the first 12 hourly data points (12 hours)
  const chartData = data.slice(0, 12).map((slot) => {
    const d = new Date(slot.dt * 1000)
    // Custom formatted hour (e.g. "12 PM")
    const hour = d.toLocaleTimeString(undefined, {
      hour: 'numeric',
      hour12: true
    })
    
    // Support Celsius/Fahrenheit conversion
    let tempVal = slot.temp
    if (unit === 'imperial') {
      tempVal = (slot.temp * 9) / 5 + 32
    }
    
    return {
      time: hour,
      temp: Math.round(tempVal),
    }
  })

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-card rounded-xl px-3 py-2 text-xs border border-white/10 shadow-lg text-white">
          <p className="font-semibold text-[#9CA3AF] mb-0.5">{payload[0].payload.time}</p>
          <p className="text-sm font-bold text-white">{payload[0].value}°{unit === 'imperial' ? 'F' : 'C'}</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="w-full h-44 sm:h-48 mt-4 select-none">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 15, right: 10, left: 10, bottom: 5 }}>
          <defs>
            {/* Stroke glow linear gradient */}
            <linearGradient id="tempLineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFD166" />
              <stop offset="50%" stopColor="#FF9F43" />
              <stop offset="100%" stopColor="#FF5E62" />
            </linearGradient>
            
            {/* Fill area linear gradient */}
            <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF9F43" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#FF9F43" stopOpacity={0.0} />
            </linearGradient>
            
            {/* Glowing line filter */}
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <XAxis
            dataKey="time"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#9CA3AF', fontSize: 10, fontWeight: 500 }}
            dy={8}
          />
          <YAxis
            hide
            domain={['dataMin - 3', 'dataMax + 3']}
          />
          <Tooltip 
            content={<CustomTooltip />} 
            cursor={{ stroke: 'rgba(255,255,255,0.06)', strokeWidth: 1 }} 
          />
          
          <Area
            type="monotone"
            dataKey="temp"
            stroke="url(#tempLineGrad)"
            strokeWidth={2.5}
            fill="url(#tempAreaGrad)"
            filter="url(#glow)"
            activeDot={{
              r: 4.5,
              stroke: '#111315',
              strokeWidth: 2,
              fill: '#FFD166',
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

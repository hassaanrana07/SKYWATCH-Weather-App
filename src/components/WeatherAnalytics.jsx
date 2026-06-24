import { useState } from 'react'
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { useUnit } from '../context/UnitContext.jsx'
import { Thermometer, Droplets, Wind } from 'lucide-react'

export function WeatherAnalytics({ hourlyForecast, unit }) {
  const { formatTemp } = useUnit()
  const [activeTab, setActiveTab] = useState('temp')

  if (!hourlyForecast || hourlyForecast.length === 0) return null

  // 1. Temperature Trend (-12h simulated history + +24h prediction)
  const currentTemp = hourlyForecast[0]?.temp ?? 20
  
  const historyData = [
    { time: '12h Ago', temp: currentTemp - 3.5, type: 'history' },
    { time: '9h Ago', temp: currentTemp - 2, type: 'history' },
    { time: '6h Ago', temp: currentTemp - 0.5, type: 'history' },
    { time: '3h Ago', temp: currentTemp + 1, type: 'history' },
  ]

  const predictionData = hourlyForecast.slice(0, 8).map((slot, idx) => {
    const d = new Date(slot.dt * 1000)
    const hourStr = d.toLocaleTimeString(undefined, { hour: 'numeric', hour12: true })
    return {
      time: idx === 0 ? 'Now' : hourStr,
      temp: slot.temp,
      type: 'prediction'
    }
  })

  const tempChartData = [...historyData, ...predictionData].map(item => {
    let tVal = item.temp
    if (unit === 'imperial') {
      tVal = (item.temp * 9) / 5 + 32
    }
    return {
      ...item,
      value: Math.round(tVal),
    }
  })

  // 2. Humidity Trend (next 12 hours)
  const humidityChartData = hourlyForecast.slice(0, 12).map((slot, idx) => {
    const d = new Date(slot.dt * 1000)
    const hourStr = d.toLocaleTimeString(undefined, { hour: 'numeric', hour12: true })
    return {
      time: idx === 0 ? 'Now' : hourStr,
      value: slot.humidity,
    }
  })

  // 3. Wind Speed Trend (next 12 hours)
  const windChartData = hourlyForecast.slice(0, 12).map((slot, idx) => {
    const d = new Date(slot.dt * 1000)
    const hourStr = d.toLocaleTimeString(undefined, { hour: 'numeric', hour12: true })
    
    let wVal = slot.windSpeed
    if (unit === 'imperial') {
      wVal = slot.windSpeed * 2.23694
    }

    return {
      time: idx === 0 ? 'Now' : hourStr,
      value: Math.round(wVal * 10) / 10,
    }
  })

  const activeConfig = {
    temp: {
      data: tempChartData,
      title: 'Temperature Profile',
      stroke: 'url(#analyticsTempStroke)',
      fill: 'url(#analyticsTempFill)',
      color: '#FF9F43',
      icon: Thermometer,
      tooltipSuffix: '°'
    },
    humidity: {
      data: humidityChartData,
      title: 'Humidity Profile',
      stroke: 'url(#analyticsHumidityStroke)',
      fill: 'url(#analyticsHumidityFill)',
      color: '#3B82F6',
      icon: Droplets,
      tooltipSuffix: '%'
    },
    wind: {
      data: windChartData,
      title: 'Wind Speed Profile',
      stroke: 'url(#analyticsWindStroke)',
      fill: 'url(#analyticsWindFill)',
      color: '#10B981',
      icon: Wind,
      tooltipSuffix: unit === 'imperial' ? ' mph' : ' m/s'
    }
  }[activeTab]

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload
      return (
        <div className="glass-card rounded-xl px-3 py-2 text-xs border border-white/10 shadow-lg text-white">
          <p className="font-semibold text-[#9CA3AF] mb-0.5">{dataPoint.time}</p>
          <p className="text-sm font-bold text-white">
            {payload[0].value}{activeConfig.tooltipSuffix}
          </p>
          {dataPoint.type && (
            <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded mt-1 inline-block ${
              dataPoint.type === 'history' ? 'bg-white/5 text-[#9CA3AF]' : 'bg-orange-500/10 text-orange-400 border border-orange-500/20'
            }`}>
              {dataPoint.type}
            </span>
          )}
        </div>
      )
    }
    return null
  }

  return (
    <div className="bg-white/[0.05] border border-white/[0.08] rounded-[20px] p-5 text-white select-none h-full flex flex-col justify-between">
      {/* Header and selection tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#9CA3AF]">
            Weather Analytics
          </span>
          <h3 className="text-sm font-bold text-white tracking-tight mt-0.5">{activeConfig.title}</h3>
        </div>

        <div className="flex bg-white/5 border border-white/5 rounded-2xl p-1 gap-1 self-start sm:self-center">
          <button
            onClick={() => setActiveTab('temp')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-extrabold tracking-wider uppercase transition cursor-pointer ${
              activeTab === 'temp' ? 'bg-white/10 text-white shadow-sm' : 'text-[#9CA3AF] hover:text-white'
            }`}
          >
            <Thermometer className="h-3.5 w-3.5" />
            <span>Temp</span>
          </button>
          <button
            onClick={() => setActiveTab('humidity')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-extrabold tracking-wider uppercase transition cursor-pointer ${
              activeTab === 'humidity' ? 'bg-white/10 text-white shadow-sm' : 'text-[#9CA3AF] hover:text-white'
            }`}
          >
            <Droplets className="h-3.5 w-3.5" />
            <span>Humidity</span>
          </button>
          <button
            onClick={() => setActiveTab('wind')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-extrabold tracking-wider uppercase transition cursor-pointer ${
              activeTab === 'wind' ? 'bg-white/10 text-white shadow-sm' : 'text-[#9CA3AF] hover:text-white'
            }`}
          >
            <Wind className="h-3.5 w-3.5" />
            <span>Wind</span>
          </button>
        </div>
      </div>

      {/* Recharts Curve rendering */}
      <div className="w-full h-52 select-none">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={activeConfig.data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
            <defs>
              {/* Temp gradient stroke and fill */}
              <linearGradient id="analyticsTempStroke" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#FFD166" />
                <stop offset="100%" stopColor="#FF9F43" />
              </linearGradient>
              <linearGradient id="analyticsTempFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF9F43" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#FF9F43" stopOpacity={0} />
              </linearGradient>

              {/* Humidity gradient stroke and fill */}
              <linearGradient id="analyticsHumidityStroke" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="100%" stopColor="#3B82F6" />
              </linearGradient>
              <linearGradient id="analyticsHumidityFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
              </linearGradient>

              {/* Wind gradient stroke and fill */}
              <linearGradient id="analyticsWindStroke" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#34D399" />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>
              <linearGradient id="analyticsWindFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>

              {/* Chart line glow filter */}
              <filter id="analyticsGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <CartesianGrid 
              stroke="rgba(255,255,255,0.03)" 
              strokeDasharray="3 3" 
              vertical={false} 
            />
            
            <XAxis
              dataKey="time"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#9CA3AF', fontSize: 10, fontWeight: 500 }}
              dy={8}
            />
            
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#9CA3AF', fontSize: 10, fontWeight: 500 }}
              dx={-8}
            />
            
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.05)', strokeWidth: 1 }} />
            
            <Area
              type="monotone"
              dataKey="value"
              stroke={activeConfig.stroke}
              strokeWidth={2.5}
              fill={activeConfig.fill}
              filter="url(#analyticsGlow)"
              activeDot={{
                r: 5,
                stroke: '#111315',
                strokeWidth: 2,
                fill: activeConfig.color,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

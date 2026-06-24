import { useState, useEffect, useRef } from 'react'
import { Search, Thermometer, Gauge, Eye, Sunrise, Sunset, Wind, Umbrella } from 'lucide-react'
import { searchCities } from '../services/weatherService.js'
import { WeatherIcon } from './WeatherIcon.jsx'
import { useUnit } from '../context/UnitContext.jsx'
import { formatSunTime } from '../utils/formatters.js'
import { motion } from 'framer-motion'

const POPULAR_CITIES = [
  { name: 'Lahore', country: 'Pakistan', fullName: 'Lahore, Pakistan', lat: 31.5204, lon: 74.3587 },
  { name: 'Karachi', country: 'Pakistan', fullName: 'Karachi, Pakistan', lat: 24.8607, lon: 67.0011 },
  { name: 'Islamabad', country: 'Pakistan', fullName: 'Islamabad, Pakistan', lat: 33.6844, lon: 73.0479 },
  { name: 'Berlin', country: 'Germany', fullName: 'Berlin, Germany', lat: 52.5200, lon: 13.4050 },
  { name: 'London', country: 'United Kingdom', fullName: 'London, United Kingdom', lat: 51.5074, lon: -0.1278 },
  { name: 'New York', country: 'United States', fullName: 'New York, United States', lat: 40.7128, lon: -74.0060 },
  { name: 'Dubai', country: 'United Arab Emirates', fullName: 'Dubai, United Arab Emirates', lat: 25.2048, lon: 55.2708 },
  { name: 'Istanbul', country: 'Turkey', fullName: 'Istanbul, Turkey', lat: 41.0082, lon: 28.9784 },
  { name: 'Toronto', country: 'Canada', fullName: 'Toronto, Canada', lat: 43.6532, lon: -79.3832 },
  { name: 'Sydney', country: 'Australia', fullName: 'Sydney, Australia', lat: -33.8688, lon: 151.2093 }
]

const countryNameMap = {
  PK: 'Pakistan',
  DE: 'Germany',
  GB: 'United Kingdom',
  US: 'United States',
  AE: 'United Arab Emirates',
  TR: 'Turkey',
  CA: 'Canada',
  AU: 'Australia',
  FR: 'France',
  IN: 'India',
  JP: 'Japan',
  CN: 'China',
  IT: 'Italy',
  ES: 'Spain',
  BR: 'Brazil',
  ZA: 'South Africa',
  SA: 'Saudi Arabia',
  EG: 'Egypt',
  RU: 'Russia'
}

const getCountryName = (code) => {
  if (!code) return ''
  if (code.length > 2) return code
  return countryNameMap[code.toUpperCase()] || code
}

const highlightMatch = (text, query) => {
  if (!query) return text
  const parts = text.split(new RegExp(`(${query})`, 'gi'))
  return (
    <span>
      {parts.map((part, i) => 
        part.toLowerCase() === query.toLowerCase() 
          ? <span key={i} className="text-amber-400 font-extrabold">{part}</span> 
          : part
      )}
    </span>
  )
}

export function WeatherSidebar({
  data,
  aqi,
  aqiComponents,
  dailyForecast,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  onLocate
}) {
  const { formatTemp, formatWind } = useUnit()
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const wrapperRef = useRef(null)

  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const stored = localStorage.getItem('skywatch_recent_searches')
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  const [favoritesList, setFavoritesList] = useState(() => {
    try {
      const stored = localStorage.getItem('skywatch_favorites')
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  const handleFocus = () => {
    setShowSuggestions(true)
    setActiveIndex(-1)
    try {
      const storedRecent = localStorage.getItem('skywatch_recent_searches')
      setRecentSearches(storedRecent ? JSON.parse(storedRecent) : [])
      const storedFav = localStorage.getItem('skywatch_favorites')
      setFavoritesList(storedFav ? JSON.parse(storedFav) : [])
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      const q = searchValue?.trim()
      if (q && q.length >= 2 && showSuggestions) {
        setIsSearching(true)
        setActiveIndex(-1)

        // 1. Filter matching popular cities
        const matchingPopular = POPULAR_CITIES.filter(c => 
          c.name.toLowerCase().includes(q.toLowerCase()) || 
          c.country.toLowerCase().includes(q.toLowerCase())
        )

        // 2. Fetch from Geocoding API
        let apiResults = []
        try {
          apiResults = await searchCities(q)
        } catch (err) {
          console.error(err)
        }

        // 3. Combine and remove duplicates
        const combined = [...matchingPopular]
        apiResults.forEach(apiCity => {
          const isDup = combined.some(c => 
            c.name.toLowerCase() === apiCity.name.toLowerCase() && 
            getCountryName(c.country).toLowerCase() === getCountryName(apiCity.country).toLowerCase()
          )
          if (!isDup) {
            combined.push({
              name: apiCity.name,
              country: apiCity.country,
              lat: apiCity.lat,
              lon: apiCity.lon
            })
          }
        })

        // 4. Sort matching favorites first
        const sorted = combined.sort((a, b) => {
          const aFav = favoritesList.some(f => f.toLowerCase().includes(a.name.toLowerCase()))
          const bFav = favoritesList.some(f => f.toLowerCase().includes(b.name.toLowerCase()))
          if (aFav && !bFav) return -1
          if (!aFav && bFav) return 1
          return 0
        })

        setSuggestions(sorted)
        setIsSearching(false)
      } else {
        setSuggestions([])
      }
    }, 300)

    return () => clearTimeout(delayDebounceFn)
  }, [searchValue, showSuggestions, favoritesList])

  const addToRecent = (fullName) => {
    try {
      const stored = localStorage.getItem('skywatch_recent_searches')
      let recent = stored ? JSON.parse(stored) : []
      recent = recent.filter(c => c.toLowerCase() !== fullName.toLowerCase())
      recent.unshift(fullName)
      recent = recent.slice(0, 5)
      setRecentSearches(recent)
      localStorage.setItem('skywatch_recent_searches', JSON.stringify(recent))
    } catch (e) {
      console.error(e)
    }
  }

  const itemsToRender = !searchValue || !searchValue.trim()
    ? [
        ...favoritesList.map(f => ({ type: 'favorite', fullName: f })),
        ...recentSearches.map(r => ({ type: 'recent', fullName: r }))
      ]
    : suggestions.map(s => ({ type: 'suggestion', fullName: `${s.name}, ${getCountryName(s.country)}`, city: s }))

  const handleItemSelect = (item) => {
    if (item.type === 'suggestion') {
      const city = item.city
      const countryName = getCountryName(city.country)
      const fullName = `${city.name}, ${countryName}`
      onSearchChange(fullName)
      addToRecent(fullName)
      setShowSuggestions(false)
      setTimeout(onSearchSubmit, 50)
    } else {
      onSearchChange(item.fullName)
      addToRecent(item.fullName)
      setShowSuggestions(false)
      setTimeout(onSearchSubmit, 50)
    }
  }

  const handleKeyDown = (e) => {
    if (showSuggestions && itemsToRender.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIndex(prev => (prev < itemsToRender.length - 1 ? prev + 1 : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIndex(prev => (prev > 0 ? prev - 1 : itemsToRender.length - 1))
      } else if (e.key === 'Enter') {
        if (activeIndex >= 0 && activeIndex < itemsToRender.length) {
          e.preventDefault()
          handleItemSelect(itemsToRender[activeIndex])
        }
      } else if (e.key === 'Escape') {
        setShowSuggestions(false)
      }
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (showSuggestions && activeIndex >= 0 && activeIndex < itemsToRender.length) {
      handleItemSelect(itemsToRender[activeIndex])
    } else {
      const q = searchValue?.trim()
      if (q) {
        addToRecent(q)
      }
      setShowSuggestions(false)
      onSearchSubmit()
    }
  }

  const [localTime, setLocalTime] = useState(new Date())
  const tzOffset = data?.timezone ?? 0

  useEffect(() => {
    const updateTime = () => {
      const utc = Date.now() + new Date().getTimezoneOffset() * 60000
      setLocalTime(new Date(utc + tzOffset * 1000))
    }
    updateTime()
    const interval = setInterval(updateTime, 1000)
    return () => clearInterval(interval)
  }, [tzOffset])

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

  const getAqiCategory = (val) => {
    switch (val) {
      case 1:
        return { label: 'Good', color: 'text-emerald-400', bg: 'bg-emerald-500/15 border-emerald-500/20' }
      case 2:
        return { label: 'Fair', color: 'text-lime-300', bg: 'bg-lime-500/15 border-lime-500/20' }
      case 3:
        return { label: 'Moderate', color: 'text-amber-300', bg: 'bg-amber-500/15 border-amber-500/20' }
      case 4:
        return { label: 'Unhealthy', color: 'text-orange-400', bg: 'bg-orange-500/15 border-orange-500/20' }
      case 5:
        return { label: 'Danger', color: 'text-red-400', bg: 'bg-red-500/15 border-red-500/20' }
      default:
        return { label: 'Unknown', color: 'text-slate-400', bg: 'bg-white/5 border-white/10' }
    }
  }

  const category = getAqiCategory(aqi)
  const positionPercent = aqi != null ? 10 + ((aqi - 1) / 4) * 80 : 0

  return (
    <div className="flex flex-col gap-5 p-6 text-white h-full justify-start select-none">
      {/* Search Input Bar */}
      <div className="flex gap-2 items-center">
        <form onSubmit={handleSubmit} className="relative flex-1" ref={wrapperRef}>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9CA3AF]" />
            <input
              value={searchValue}
              onChange={(e) => {
                onSearchChange(e.target.value)
                setShowSuggestions(true)
                setActiveIndex(-1)
              }}
              onFocus={handleFocus}
              onKeyDown={handleKeyDown}
              placeholder="Search city..."
              className="w-full rounded-xl border border-white/5 bg-white/5 pl-10 pr-10 py-2 text-sm text-white placeholder:text-[#9CA3AF] outline-none focus:border-white/15 focus:bg-white/8 transition"
              autoComplete="off"
            />
            {onLocate && (
              <button
                type="button"
                onClick={onLocate}
                title="Detect current location"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            )}
          </div>
          {showSuggestions && itemsToRender.length > 0 && (
            <div className="absolute z-50 left-0 right-0 mt-2 rounded-[20px] border border-white/10 bg-[#111315]/95 py-2 shadow-2xl backdrop-blur-2xl max-h-[300px] overflow-y-auto custom-scrollbar">
              {isSearching ? (
                <div className="px-4 py-2.5 text-xs text-[#9CA3AF]">Searching...</div>
              ) : (!searchValue || !searchValue.trim()) ? (
                <div className="flex flex-col">
                  {/* Favorites Header & Items */}
                  {favoritesList.length > 0 && (
                    <div>
                      <div className="px-4 py-1 text-[9px] uppercase font-bold tracking-widest text-[#9CA3AF] border-b border-white/5 mb-1">
                        Starred Locations
                      </div>
                      {itemsToRender
                        .filter(item => item.type === 'favorite')
                        .map((item, idx) => {
                          const globalIdx = itemsToRender.indexOf(item)
                          const [city, country] = item.fullName.split(',')
                          return (
                            <button
                              key={`fav-${idx}`}
                              type="button"
                              onMouseEnter={() => setActiveIndex(globalIdx)}
                              onClick={() => handleItemSelect(item)}
                              className={`w-full text-left px-4 py-2 flex items-center gap-3 transition font-medium cursor-pointer ${
                                activeIndex === globalIdx ? 'bg-white/5 text-white' : 'text-[#EAEAEA]'
                              }`}
                            >
                              <span className="text-sm text-yellow-400">⭐</span>
                              <div className="flex flex-col text-left">
                                <span className="text-xs font-bold">{city}</span>
                                {country && <span className="text-[9px] text-[#9CA3AF] uppercase font-bold tracking-wider mt-0.5">{country.trim()}</span>}
                              </div>
                            </button>
                          )
                        })}
                    </div>
                  )}

                  {/* Recent Searches Header & Items */}
                  {recentSearches.length > 0 && (
                    <div className={favoritesList.length > 0 ? 'mt-2' : ''}>
                      <div className="px-4 py-1 text-[9px] uppercase font-bold tracking-widest text-[#9CA3AF] border-b border-white/5 mb-1">
                        Recent Searches
                      </div>
                      {itemsToRender
                        .filter(item => item.type === 'recent')
                        .map((item, idx) => {
                          const globalIdx = itemsToRender.indexOf(item)
                          const [city, country] = item.fullName.split(',')
                          return (
                            <button
                              key={`recent-${idx}`}
                              type="button"
                              onMouseEnter={() => setActiveIndex(globalIdx)}
                              onClick={() => handleItemSelect(item)}
                              className={`w-full text-left px-4 py-2 flex items-center gap-3 transition font-medium cursor-pointer ${
                                activeIndex === globalIdx ? 'bg-white/5 text-white' : 'text-[#EAEAEA]'
                              }`}
                            >
                              <span className="text-xs text-[#9CA3AF]">🕒</span>
                              <div className="flex flex-col text-left">
                                <span className="text-xs font-bold">{city}</span>
                                {country && <span className="text-[9px] text-[#9CA3AF] uppercase font-bold tracking-wider mt-0.5">{country.trim()}</span>}
                              </div>
                            </button>
                          )
                        })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col">
                  {itemsToRender.map((item, idx) => {
                    const isFav = favoritesList.some(f => f.toLowerCase().includes(item.city.name.toLowerCase()))
                    const countryName = getCountryName(item.city.country)
                    return (
                      <button
                        key={`sug-${idx}`}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => handleItemSelect(item)}
                        className={`w-full text-left px-4 py-2 flex items-center gap-3 transition font-medium cursor-pointer ${
                          activeIndex === idx ? 'bg-white/5 text-white' : 'text-[#EAEAEA]'
                        }`}
                      >
                        <span className="text-sm">{isFav ? '⭐' : '📍'}</span>
                        <div className="flex flex-col text-left">
                          <span className="text-xs font-bold">
                            {highlightMatch(item.city.name, searchValue)}
                          </span>
                          <span className="text-[9px] text-[#9CA3AF] uppercase font-bold tracking-wider mt-0.5">
                            {countryName}
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </form>
      </div>

      {data ? (
        <div className="space-y-5 flex-1 flex flex-col justify-start">
          
          {/* 1. Location Card */}
          <div className="bg-white/[0.05] border border-white/[0.08] rounded-[20px] p-5 text-white select-none flex flex-col">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase font-bold tracking-widest text-[#9CA3AF]">Location</span>
              <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20 font-bold tracking-wider">
                REAL-TIME
              </span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white mt-3 leading-tight">
              {data.displayName || data.cityName}
              {data.displayCountry || data.country ? (
                <span className="text-sm font-normal text-[#9CA3AF] ml-1">
                  , {data.displayCountry || data.country}
                </span>
              ) : null}
            </h2>
            <div className="flex flex-col gap-1.5 mt-3 text-xs text-[#9CA3AF] font-bold">
              <span>{formattedDate}</span>
              <span className="tabular-nums text-white text-sm mt-0.5">{formattedTime}</span>
            </div>
          </div>

          {/* 2. Current Temperature Card */}
          <div className="bg-white/[0.05] border border-white/[0.08] rounded-[20px] p-5 text-white select-none flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex flex-col items-start text-left">
                <div className="flex items-start">
                  <span className="text-[48px] sm:text-[64px] font-bold tracking-tight text-white leading-none">
                    {formatTemp(data.temp, false)}
                  </span>
                  <span className="text-xl sm:text-2xl font-bold text-[#FF9F43] ml-0.5 mt-0.5 sm:mt-1">°</span>
                </div>
                <p className="text-base font-bold capitalize text-white mt-2">{data.description}</p>
                <p className="text-xs font-semibold text-[#9CA3AF] mt-1">Feels like {formatTemp(data.feelsLike, true)}</p>
              </div>
              <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center flex-shrink-0">
                <WeatherIcon 
                  condition={data.weatherMain} 
                  iconCode={data.icon} 
                  className="h-10 w-10 text-white" 
                />
              </div>
            </div>
          </div>

          {/* 3. Weather Details Card */}
          <div className="bg-white/[0.05] border border-white/[0.08] rounded-[20px] p-5 text-white select-none flex flex-col">
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white/[0.03] border border-white/5 rounded-xl p-2 text-center flex flex-col items-center">
                <Wind className="h-4 w-4 text-[#FF9F43] mb-1" />
                <span className="text-[9px] text-[#9CA3AF] uppercase font-bold tracking-wider">Wind</span>
                <span className="text-xs font-semibold text-white mt-1 truncate max-w-full">
                  {formatWind(data.windSpeed)}
                </span>
              </div>
              <div className="bg-white/[0.03] border border-white/5 rounded-xl p-2 text-center flex flex-col items-center">
                <Gauge className="h-4 w-4 text-sky-400 mb-1" />
                <span className="text-[9px] text-[#9CA3AF] uppercase font-bold tracking-wider">Pressure</span>
                <span className="text-xs font-semibold text-white mt-1 truncate max-w-full">
                  {data.pressure} hPa
                </span>
              </div>
              <div className="bg-white/[0.03] border border-white/5 rounded-xl p-2 text-center flex flex-col items-center">
                <Eye className="h-4 w-4 text-emerald-400 mb-1" />
                <span className="text-[9px] text-[#9CA3AF] uppercase font-bold tracking-wider">Visibility</span>
                <span className="text-xs font-semibold text-white mt-1 truncate max-w-full">
                  {data.visibility != null ? `${data.visibility.toFixed(1)} km` : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* 3. Air Quality Card */}
          {aqi != null && (
            <div className="bg-white/[0.05] border border-white/[0.08] rounded-[20px] p-5 text-white select-none flex flex-col">
              <div className="flex justify-between items-center mb-3">
                <span className="text-[11px] uppercase font-bold tracking-widest text-[#9CA3AF]">
                  Air Quality
                </span>
                <span className={`text-[10px] font-extrabold px-3 py-1 rounded-xl border ${category.bg} ${category.color} uppercase tracking-wider`}>
                  AQI {aqi} · {category.label}
                </span>
              </div>

              {/* Slider */}
              <div className="my-3">
                <div className="relative h-2.5 w-full rounded-full bg-gradient-to-r from-emerald-500 via-yellow-400 via-orange-400 to-red-500">
                  <motion.div
                    initial={{ left: '0%' }}
                    animate={{ left: `${positionPercent}%` }}
                    transition={{ type: 'spring', stiffness: 90, damping: 15, delay: 0.15 }}
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 rounded-full border-2 border-[#111315] bg-white shadow-[0_0_8px_rgba(255,255,255,0.7)] cursor-pointer"
                  />
                </div>
                <div className="flex justify-between text-[9px] font-bold text-[#9CA3AF] mt-2 px-1">
                  <span>Good</span>
                  <span>Moderate</span>
                  <span>Unhealthy</span>
                  <span>Danger</span>
                </div>
              </div>

              {/* 2x2 Pollutant grid showing PM2.5, PM10, NO2, O3 */}
              {aqiComponents && (
                <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-white/5 leading-normal">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-[#9CA3AF] font-medium">PM2.5</span>
                    <span className="text-[12px] font-semibold text-white mt-0.5">
                      {aqiComponents.pm2_5?.toFixed(1)} <span className="text-[9px] text-[#9CA3AF]">µg/m³</span>
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-[#9CA3AF] font-medium">PM10</span>
                    <span className="text-[12px] font-semibold text-white mt-0.5">
                      {aqiComponents.pm10?.toFixed(1)} <span className="text-[9px] text-[#9CA3AF]">µg/m³</span>
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-[#9CA3AF] font-medium">NO₂</span>
                    <span className="text-[12px] font-semibold text-white mt-0.5">
                      {aqiComponents.no2?.toFixed(1)} <span className="text-[9px] text-[#9CA3AF]">µg/m³</span>
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-[#9CA3AF] font-medium">O₃</span>
                    <span className="text-[12px] font-semibold text-white mt-0.5">
                      {aqiComponents.o3?.toFixed(1)} <span className="text-[9px] text-[#9CA3AF]">µg/m³</span>
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4. Sun Cycle Card */}
          {(() => {
            const tz = data.timezone ?? 0
            const sunriseTime = data.sunrise != null ? formatSunTime(data.sunrise, tz) : '—'
            const sunsetTime = data.sunset != null ? formatSunTime(data.sunset, tz) : '—'

            let durationText = '—'
            if (data.sunrise && data.sunset) {
              const diffSec = data.sunset - data.sunrise
              const hrs = Math.floor(diffSec / 3600)
              const mins = Math.round((diffSec % 3600) / 60)
              durationText = `${hrs}h ${mins}m`
            }

            const now = Math.floor(Date.now() / 1000)
            const isDay = data.sunrise != null && data.sunset != null && now >= data.sunrise && now <= data.sunset
            
            let ratio = 0
            let sunCoords = { x: 23, y: 85 }

            if (isDay && data.sunrise && data.sunset) {
              const totalDaylight = data.sunset - data.sunrise
              const elapsed = now - data.sunrise
              ratio = Math.max(0, Math.min(1, elapsed / totalDaylight))
              
              const cx = 75
              const cy = 85
              const r = 52
              const angle = Math.PI - ratio * Math.PI
              
              sunCoords = {
                x: cx + r * Math.cos(angle),
                y: cy - r * Math.sin(angle)
              }
            } else if (data.sunset && now > data.sunset) {
              sunCoords = { x: 127, y: 85 }
              ratio = 1
            }

            const arcLength = Math.PI * 52

            return (
              <div className="bg-white/[0.05] border border-white/[0.08] rounded-[20px] p-5 text-white select-none flex flex-col">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[11px] uppercase font-bold tracking-widest text-[#9CA3AF]">
                    Solar Cycle
                  </span>
                  <span className="text-[9px] bg-amber-500/10 text-amber-400 px-2.5 py-0.5 rounded-full border border-amber-500/20 font-extrabold tracking-wider">
                    SUN PATH
                  </span>
                </div>

                <div className="flex justify-center items-center my-3 relative h-[95px] w-full">
                  <svg className="w-[150px] h-[95px] overflow-visible">
                    <line x1="5" y1="85" x2="145" y2="85" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                    <path 
                      d="M 23 85 A 52 52 0 0 1 127 85" 
                      fill="none" 
                      stroke="rgba(255,255,255,0.06)" 
                      strokeWidth="2" 
                    />
                    <motion.path 
                      d="M 23 85 A 52 52 0 0 1 127 85" 
                      fill="none" 
                      stroke="url(#sunArcGradSidebar)" 
                      strokeWidth="2.5"
                      strokeDasharray={arcLength}
                      initial={{ strokeDashoffset: arcLength }}
                      animate={{ strokeDashoffset: arcLength - ratio * arcLength }}
                      transition={{ duration: 1.5, ease: 'easeOut' }}
                    />
                    <defs>
                      <linearGradient id="sunArcGradSidebar" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#FF9F43" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="#FFD166" stopOpacity={1} />
                      </linearGradient>
                    </defs>
                    <motion.circle 
                      cx={sunCoords.x} 
                      cy={sunCoords.y} 
                      r="5" 
                      fill="#FFD166" 
                      stroke="#FF9F43"
                      strokeWidth="1.5"
                      className={isDay ? "animate-pulse" : ""}
                    />
                  </svg>
                  <div className="absolute top-[48px] flex flex-col items-center">
                    <span className="text-[9px] text-[#9CA3AF] uppercase font-bold tracking-widest">Daylight</span>
                    <span className="text-sm font-extrabold text-white mt-0.5">{durationText}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/5 flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2">
                    <Sunrise className="h-4.5 w-4.5 text-amber-300 flex-shrink-0" />
                    <div className="flex flex-col">
                      <span className="text-[8px] text-[#9CA3AF] uppercase font-bold tracking-wider">Sunrise</span>
                      <span className="font-bold text-white mt-0.5">{sunriseTime}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Sunset className="h-4.5 w-4.5 text-orange-400 flex-shrink-0" />
                    <div className="flex flex-col text-right">
                      <span className="text-[8px] text-[#9CA3AF] uppercase font-bold tracking-wider">Sunset</span>
                      <span className="font-bold text-white mt-0.5">{sunsetTime}</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })()}

          {/* 5. Mini Forecast Card */}
          {dailyForecast && dailyForecast.length > 0 && (
            <div className="bg-white/[0.05] border border-white/[0.08] rounded-[20px] p-5 text-white select-none flex flex-col">
              <div className="flex justify-between items-center mb-3">
                <span className="text-[11px] uppercase font-bold tracking-widest text-[#9CA3AF]">
                  3-Day Outlook
                </span>
              </div>
              <div className="space-y-3">
                {dailyForecast.slice(0, 3).map((day, idx) => {
                  let dayName = ''
                  if (idx === 0) {
                    dayName = 'Today'
                  } else if (idx === 1) {
                    dayName = 'Tomorrow'
                  } else {
                    dayName = new Date(day.dt * 1000).toLocaleString(undefined, { weekday: 'long' })
                  }
                  const maxVal = day.max != null ? Math.round(day.max) : null
                  const minVal = day.min != null ? Math.round(day.min) : null
                  return (
                    <div key={day.dt} className="flex items-center justify-between text-xs font-semibold">
                      <span className="w-20 text-left text-slate-300">{dayName}</span>
                      <div className="flex-1 flex justify-center">
                        <WeatherIcon 
                          condition={day.description} 
                          iconCode={day.icon} 
                          className="h-5 w-5 text-white" 
                        />
                      </div>
                      <span className="w-20 text-right text-white">
                        {maxVal}° <span className="text-[#9CA3AF] font-normal">/ {minVal}°</span>
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center text-xs text-[#9CA3AF] mt-12">
          Search for a city or click the locate icon to get weather intelligence.
        </div>
      )}
    </div>
  )
}

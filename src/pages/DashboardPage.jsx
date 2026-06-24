import { useEffect, useRef, useState } from 'react'
import { useWeather } from '../hooks/useWeather.js'
import { useFavorites } from '../hooks/useFavorites.js'
import { LAST_CITY_KEY } from '../utils/authStorage.js'
import { LoadingSpinner } from '../components/LoadingSpinner.jsx'
import { WeatherSidebar } from '../components/WeatherSidebar.jsx'
import { WeatherHero } from '../components/WeatherHero.jsx'
import { HourlyForecast } from '../components/HourlyForecast.jsx'
import { DailyForecast } from '../components/DailyForecast.jsx'
import { WeatherAnalytics } from '../components/WeatherAnalytics.jsx'
import { WeatherMetrics } from '../components/WeatherMetrics.jsx'
import { DetailedMetrics } from '../components/DetailedMetrics.jsx'
import { useLocation } from 'react-router-dom'
import { useUnit } from '../context/UnitContext.jsx'
import { getCityNameFromCoords } from '../services/weatherService.js'
import { motion, AnimatePresence } from 'framer-motion'

export function DashboardPage() {
  const detailsRef = useRef(null)
  const location = useLocation()
  const { unit } = useUnit()
  
  const [activeCity, setActiveCity] = useState(() => {
    try {
      return localStorage.getItem(LAST_CITY_KEY) || ''
    } catch {
      return ''
    }
  })
  
  const [input, setInput] = useState(() => {
    try {
      return localStorage.getItem(LAST_CITY_KEY) || ''
    } catch {
      return ''
    }
  })

  const [dismissed, setDismissed] = useState(false)
  const [geoError, setGeoError] = useState('')
  const [geoLoading, setGeoLoading] = useState(false)
  const { isFavorite, toggleFavorite } = useFavorites()

  // Detect and resolve user location coordinates
  const handleLocate = (isInitial = false) => {
    if (!navigator.geolocation) {
      if (isInitial) {
        setActiveCity('Lahore, Pakistan')
        setInput('Lahore, Pakistan')
        localStorage.setItem(LAST_CITY_KEY, 'Lahore, Pakistan')
      } else {
        setGeoError('Geolocation is not supported by your browser.')
      }
      return
    }
    setGeoLoading(true)
    setGeoError('')
    setDismissed(false)
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        try {
          const cityName = await getCityNameFromCoords(latitude, longitude)
          localStorage.setItem(LAST_CITY_KEY, cityName)
          setInput(cityName)
          setActiveCity(cityName)
        } catch (err) {
          console.error(err)
          if (isInitial) {
            setActiveCity('Lahore, Pakistan')
            setInput('Lahore, Pakistan')
            localStorage.setItem(LAST_CITY_KEY, 'Lahore, Pakistan')
          } else {
            setGeoError(err.userMessage || 'Could not resolve your city name.')
          }
        } finally {
          setGeoLoading(false)
        }
      },
      (error) => {
        console.error(error)
        setGeoLoading(false)
        if (isInitial) {
          setActiveCity('Lahore, Pakistan')
          setInput('Lahore, Pakistan')
          localStorage.setItem(LAST_CITY_KEY, 'Lahore, Pakistan')
        } else {
          if (error.code === error.PERMISSION_DENIED) {
            setGeoError('Location access denied. Please check browser settings.')
          } else {
            setGeoError('Failed to retrieve location.')
          }
        }
      },
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }

  // Trigger geolocation on mount if no cached search exists
  useEffect(() => {
    const cached = localStorage.getItem(LAST_CITY_KEY)
    if (!cached && !location.state?.favoriteCity) {
      handleLocate(true)
    }
  }, [])

  useEffect(() => {
    if (location.state?.favoriteCity) {
      setActiveCity(location.state.favoriteCity)
      setInput(location.state.favoriteCity)
    }
  }, [location.state])

  const {
    currentWeather,
    hourlyForecast,
    dailyForecast,
    aqiCurrent,
    loading,
    error,
    refetch,
  } = useWeather(activeCity)

  // Sync resolved display city back to localStorage and input field
  useEffect(() => {
    if (currentWeather) {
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
      const code = currentWeather.displayCountry || currentWeather.country
      const country = (code && code.length <= 2) ? (countryNameMap[code.toUpperCase()] || code) : code
      const cleanName = `${currentWeather.displayName || currentWeather.cityName}${country ? `, ${country}` : ''}`
      localStorage.setItem(LAST_CITY_KEY, cleanName)
      setInput(cleanName)
    }
  }, [currentWeather])

  const handleSearch = () => {
    const q = input.trim()
    if (!q) return
    localStorage.setItem(LAST_CITY_KEY, q)
    setDismissed(false)
    if (q === activeCity) refetch()
    else setActiveCity(q)
  }

  const handleSeeDetails = () => {
    detailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const displayError = error || geoError
  const showEmpty = !activeCity && !loading && !geoLoading

  return (
    <div className="-mx-4 -my-6 sm:-mx-6 lg:-mx-10 lg:-my-8 min-h-screen bg-[#111315] relative overflow-hidden flex flex-col items-center justify-start p-4 py-8 sm:p-6 lg:p-8 font-sans text-white select-none">
      
      {/* Background Graphic Patterns */}
      <div className="absolute top-0 left-0 w-full h-full z-0 overflow-hidden pointer-events-none">
        {/* Glow circles */}
        <div className="bg-amber-500/10 w-96 h-96 rounded-full blur-[110px] absolute -top-12 -left-12 pointer-events-none" />
        <div className="bg-blue-500/10 w-[500px] h-[500px] rounded-full blur-[130px] absolute -bottom-24 -right-24 pointer-events-none" />
        
        {/* Abstract path curves */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.03] pointer-events-none" xmlns="http://www.w3.org/2000/svg">
          <path d="M-100 200 C 300 400, 600 100, 1200 300" fill="none" stroke="white" strokeWidth="2" />
          <path d="M0 600 C 400 300, 800 800, 1400 500" fill="none" stroke="white" strokeWidth="2" />
        </svg>
        
        {/* Noise overlay */}
        <div className="dashboard-grain" />
      </div>

      {/* Main glass wrapper container */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full max-w-7xl rounded-[32px] glass-panel border border-white/10 shadow-2xl relative z-10 grid lg:grid-cols-[320px_1fr] divide-y lg:divide-y-0 lg:divide-x divide-white/5 overflow-hidden min-h-[680px]"
      >
        {/* Left column sidebar */}
        <div className="w-full bg-[#151719]/40 lg:min-h-[680px]">
          <WeatherSidebar
            data={currentWeather}
            aqi={aqiCurrent?.aqi}
            aqiComponents={aqiCurrent?.components}
            dailyForecast={dailyForecast}
            searchValue={input}
            onSearchChange={setInput}
            onSearchSubmit={handleSearch}
            searchLoading={loading || geoLoading}
            isFavorite={isFavorite}
            onToggleFavorite={toggleFavorite}
            onLocate={() => handleLocate(false)}
          />
        </div>

        {/* Right column main layout */}
        <div className="flex flex-col min-w-0">
          <AnimatePresence mode="wait">
            {displayError && !dismissed && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-4 bg-red-500/10 border-b border-red-500/20 text-red-200 text-xs font-semibold flex justify-between items-center"
              >
                <span>Error: {displayError}</span>
                <button 
                  onClick={() => setDismissed(true)} 
                  className="hover:text-white px-2 py-0.5 rounded bg-white/5 transition cursor-pointer"
                >
                  Dismiss
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {((loading || geoLoading) && !currentWeather) ? (
            <div className="flex-1 flex flex-col min-w-0 p-6 space-y-5 animate-pulse">
              <div className="bg-white/5 border border-white/10 rounded-[20px] h-[350px] w-full" />
              <div className="bg-white/5 border border-white/10 rounded-[20px] h-[150px] w-full" />
              <div className="grid gap-5 lg:grid-cols-[7fr_3fr]">
                <div className="bg-white/5 border border-white/10 rounded-[20px] h-[300px]" />
                <div className="bg-white/5 border border-white/10 rounded-[20px] h-[300px]" />
              </div>
              <div className="bg-white/5 border border-white/10 rounded-[20px] h-[180px] w-full" />
              <div className="bg-white/5 border border-white/10 rounded-[20px] h-[120px] w-full" />
            </div>
          ) : showEmpty ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center min-h-[500px] text-[#9CA3AF] space-y-4">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/10 text-white text-xl animate-pulse">
                🗺️
              </div>
              <h3 className="text-lg font-bold text-white">Weather Intelligence Platform</h3>
              <p className="text-xs max-w-sm leading-relaxed">
                Detecting coordinates or searching a region inside the sidebar will compile all live weather forecasts and analytics.
              </p>
            </div>
          ) : (
            <div className={`flex-1 flex flex-col min-w-0 p-6 space-y-5 transition-all duration-300 ${loading ? 'opacity-50 pointer-events-none' : ''}`}>
              {/* Weather Hero card */}
              <div>
                <WeatherHero 
                  data={currentWeather} 
                  dailyForecast={dailyForecast} 
                  onSeeDetails={handleSeeDetails}
                />
              </div>

              {/* Next 24 Hours timeline */}
              <div>
                <HourlyForecast slots={hourlyForecast} />
              </div>

              {/* Extended Details metrics and graphs */}
              <div ref={detailsRef} className="space-y-5 pt-4 border-t border-white/5">
                {/* Analytics and Metrics Grid (70% / 30%) */}
                <div className="grid gap-5 lg:grid-cols-[7fr_3fr]">
                  <div className="h-full">
                    <WeatherAnalytics hourlyForecast={hourlyForecast} unit={unit} />
                  </div>
                  <div>
                    <WeatherMetrics data={currentWeather} />
                  </div>
                </div>

                {/* 7-day forecast (full width) */}
                <div>
                  <DailyForecast days={dailyForecast} />
                </div>

                {/* Detailed Metrics (full width) */}
                <div>
                  <DetailedMetrics data={currentWeather} />
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

import { useState, useRef, useEffect } from 'react'
import { DashboardSearchBar } from '../components/DashboardSearchBar.jsx'
import { generateWeatherPDF } from '../utils/pdfReport.js'
import { getCurrentWeather, getCoordinates, getOneCall, getAirPollution, getForecast5Day } from '../services/weatherService.js'
import { buildDailyFrom5Day } from '../utils/forecastAggregate.js'

export function DownloadReportsPage() {
  const [input, setInput] = useState('')
  const [activeCity, setActiveCity] = useState('')
  
  // Dates
  const today = new Date().toISOString().split('T')[0]
  const [startDate, setStartDate] = useState(today)
  const [endDate, setEndDate] = useState(today)
  
  const [isGenerating, setIsGenerating] = useState(false)
  const [toast, setToast] = useState('')
  
  const [cityData, setCityData] = useState(null)
  const [dailyData, setDailyData] = useState([])
  const [aqiData, setAqiData] = useState(null)
  const [error, setError] = useState('')

  const handleSearch = async () => {
    if (input.trim()) {
      setActiveCity(input.trim())
      setError('')
      try {
        const coords = await getCoordinates(input.trim())
        
        let current = null
        let aqi = null
        let daily = []

        try {
          current = await getCurrentWeather(coords.lat, coords.lon)
        } catch (e) { throw e }

        try {
          const pNow = await getAirPollution(coords.lat, coords.lon)
          aqi = pNow.aqi
        } catch (e) {}

        try {
          const onecall = await getOneCall(coords.lat, coords.lon)
          daily = onecall.daily
        } catch (e) {
          const fiveDay = await getForecast5Day(coords.lat, coords.lon)
          daily = buildDailyFrom5Day(fiveDay)
        }
        
        setCityData(current)
        setDailyData(daily)
        setAqiData(aqi)
      } catch (e) {
        setError('Failed to fetch weather data for the selected city.')
        setCityData(null)
        setDailyData([])
      }
    }
  }

  // Filter daily data based on selected dates
  const filteredDays = dailyData.filter(day => {
    if (!startDate && !endDate) return true
    const dayDate = new Date(day.dt * 1000).toISOString().split('T')[0]
    if (startDate && endDate) return dayDate >= startDate && dayDate <= endDate
    if (startDate) return dayDate >= startDate
    if (endDate) return dayDate <= endDate
    return true
  })

  const handleDownload = async () => {
    if (!activeCity || filteredDays.length === 0) {
      setToast('Please select a valid city and date range.')
      setTimeout(() => setToast(''), 3000)
      return
    }
    
    setIsGenerating(true)
    try {
      const fileName = `SkyWatch_Report_${activeCity.replace(/[^a-z0-9]/gi, '_')}_${startDate}_to_${endDate}.pdf`
      
      const reportData = filteredDays.map(day => ({
        date: new Date(day.dt * 1000).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
        cityName: cityData.cityName || activeCity,
        country: cityData.country,
        tempMax: Math.round(day.max),
        tempMin: Math.round(day.min),
        condition: day.description.charAt(0).toUpperCase() + day.description.slice(1),
        humidity: day.humidity,
        windSpeed: day.windSpeed,
        aqi: aqiData || 'N/A',
        sunrise: day.sunrise ? new Date(day.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A',
        sunset: day.sunset ? new Date(day.sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A',
      }))

      generateWeatherPDF(reportData, fileName)

      setToast(`PDF Report generated successfully!`)
    } catch (err) {
      console.error('PDF export error:', err)
      setToast('Error generating PDF report.')
    } finally {
      setIsGenerating(false)
      setTimeout(() => setToast(''), 3000)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 pt-6 pb-12 sm:px-6 relative">
      {toast && (
        <div className="absolute top-4 right-4 z-[100] rounded-xl border border-emerald-400/60 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 shadow-lg backdrop-blur dark:border-emerald-500/40 dark:bg-emerald-950/70 dark:text-emerald-100 animate-fade-in">
          {toast}
        </div>
      )}

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Download Reports</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">Generate custom daily weather reports for specific locations and date ranges.</p>
      </div>

      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/80">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">1. Select Location</h2>
          <DashboardSearchBar
            value={input}
            onChange={setInput}
            onSubmit={handleSearch}
            disabled={isGenerating}
          />
          {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
          {activeCity && cityData && (
            <p className="mt-3 text-sm text-blue-600 dark:text-blue-400 font-medium">
              Selected Location: {cityData.cityName}, {cityData.country}
            </p>
          )}
        </section>

        <section className={`rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-opacity dark:border-white/10 dark:bg-slate-900/80 ${!cityData ? 'opacity-50 pointer-events-none' : ''}`}>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">2. Select Date Range</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">Start Date</label>
              <input
                type="date"
                value={startDate}
                min={today}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200/90 bg-slate-50 px-4 py-2.5 text-slate-900 outline-none transition focus:border-blue-500/60 focus:ring-4 focus:ring-blue-500/15 dark:border-white/10 dark:bg-slate-950/60 dark:text-white dark:focus:border-blue-500/50"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300">End Date</label>
              <input
                type="date"
                value={endDate}
                min={startDate || today}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200/90 bg-slate-50 px-4 py-2.5 text-slate-900 outline-none transition focus:border-blue-500/60 focus:ring-4 focus:ring-blue-500/15 dark:border-white/10 dark:bg-slate-950/60 dark:text-white dark:focus:border-blue-500/50"
              />
            </div>
          </div>
        </section>

        <section className={`flex justify-end transition-opacity ${!cityData || filteredDays.length === 0 ? 'opacity-50 pointer-events-none' : ''}`}>
          <button
            onClick={handleDownload}
            disabled={isGenerating}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:brightness-110 disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating PDF...
              </>
            ) : (
              <>
                <span>📥</span> Download PDF Report ({filteredDays.length} {filteredDays.length === 1 ? 'Day' : 'Days'})
              </>
            )}
          </button>
        </section>
      </div>

      {/* Scrollable Daily Report Previews */}
      {cityData && filteredDays.length > 0 && (
        <div className="mt-12">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Report Preview</h2>
          <div className="grid gap-6">
            {filteredDays.map((day, index) => {
              const dayDate = new Date(day.dt * 1000)
              return (
                <div key={index} className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/80 transition hover:border-blue-500/30">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {dayDate.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{cityData.cityName}, {cityData.country}</p>
                    </div>
                    <div className="mt-2 sm:mt-0 flex items-center gap-3">
                      <img src={`https://openweathermap.org/img/wn/${day.icon}@2x.png`} alt="weather icon" className="w-12 h-12" />
                      <p className="text-2xl font-light text-slate-800 dark:text-slate-200 capitalize">{day.description}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Temperature (Min/Max)</p>
                      <p className="text-xl font-medium text-slate-800 dark:text-slate-200">{Math.round(day.min)}° / {Math.round(day.max)}°C</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Humidity</p>
                      <p className="text-xl font-medium text-slate-800 dark:text-slate-200">{day.humidity}%</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Wind Speed</p>
                      <p className="text-xl font-medium text-slate-800 dark:text-slate-200">{day.windSpeed} m/s</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Sunrise / Sunset</p>
                      <p className="text-md font-medium text-slate-800 dark:text-slate-200">
                        {day.sunrise && day.sunset 
                          ? `${new Date(day.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${new Date(day.sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                          : 'N/A'
                        }
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Air Quality</p>
                      <p className="text-xl font-medium text-slate-800 dark:text-slate-200">{aqiData ? `Index ${aqiData}` : 'N/A'}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
      
      {cityData && filteredDays.length === 0 && (
        <div className="mt-12 rounded-2xl border border-yellow-200 bg-yellow-50 p-6 text-center text-yellow-800 dark:border-yellow-900/50 dark:bg-yellow-900/20 dark:text-yellow-400">
          No forecast data available for the selected dates. You can select up to 8 days in the future.
        </div>
      )}
    </div>
  )
}

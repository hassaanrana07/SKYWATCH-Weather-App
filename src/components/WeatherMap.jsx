import { useState, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { API_KEY } from '../config.js'
import { getCurrentWeather } from '../services/weatherService.js'
import { LocationSearch } from './LocationSearch.jsx'
import { LayerSelector } from './LayerSelector.jsx'
import { MapControls } from './MapControls.jsx'
import { RadarTimeline } from './RadarTimeline.jsx'
import { WeatherIcon } from './WeatherIcon.jsx'
import { useUnit } from '../context/UnitContext.jsx'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, Wind, Droplets, Eye, Gauge, ShieldAlert } from 'lucide-react'
import './WeatherMap.css'

// Fix Leaflet default icon paths
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: new URL('leaflet/dist/images/marker-icon-2x.png', import.meta.url).href,
  iconUrl: new URL('leaflet/dist/images/marker-icon.png', import.meta.url).href,
  shadowUrl: new URL('leaflet/dist/images/marker-shadow.png', import.meta.url).href,
})

const DEFAULT_CENTER = [31.5204, 74.3587] // Lahore, PK

// Map controller component to fly/zoom maps programmatically
function MapController({ center, zoomTrigger, setMap }) {
  const map = useMap()
  
  useEffect(() => {
    if (setMap) setMap(map)
  }, [map, setMap])

  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom(), { animate: true })
    }
  }, [center, map])

  useEffect(() => {
    if (zoomTrigger) {
      if (zoomTrigger.type === 'in') map.zoomIn()
      if (zoomTrigger.type === 'out') map.zoomOut()
    }
  }, [zoomTrigger, map])

  return null
}

// Custom storm cyclonic rotating marker icon
const stormIcon = L.divIcon({
  html: `<div class="storm-rotation-icon text-red-500 text-xl font-bold flex items-center justify-center filter drop-shadow-[0_0_5px_rgba(239,68,68,0.7)] select-none">🌀</div>`,
  className: 'custom-div-icon',
  iconSize: [24, 24],
  iconAnchor: [12, 12]
})

export function WeatherMap() {
  const { formatTemp, formatWind } = useUnit()
  const [activeLayer, setActiveLayer] = useState('temp_new')
  const [timelineIndex, setTimelineIndex] = useState(0) // 0 = Now, 1 = +3h, etc.
  const [centerLoc, setCenterLoc] = useState(DEFAULT_CENTER)
  const [mapInstance, setMapInstance] = useState(null)
  const [zoomTrigger, setZoomTrigger] = useState(null)
  
  // Weather information state
  const [selectedLoc, setSelectedLoc] = useState(null)
  const [weatherData, setWeatherData] = useState(null)
  const [aqiVal, setAqiVal] = useState('Moderate')
  const [loading, setLoading] = useState(true)

  // Pre-configured storms for tracking overlay
  const storms = [
    { name: 'Typhoon Mawar', coords: [18.2, 126.5], track: [[15, 135], [18.2, 126.5], [21, 121], [24, 116]] },
    { name: 'Hurricane Arthur', coords: [28.5, -64.2], track: [[22, -58], [28.5, -64.2], [34, -70], [42, -73]] }
  ]

  // Pre-configured animated wind currents path lines
  const windPaths = [
    [[15, 40], [22, 60], [28, 80], [33, 100]],
    [[5, 80], [12, 95], [18, 110], [25, 120]],
    [[-10, 60], [-4, 75], [5, 90], [12, 110]],
    [[35, -90], [42, -75], [45, -55], [40, -35]]
  ]

  // Automatically geolocate user coordinates on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = [pos.coords.latitude, pos.coords.longitude]
          setCenterLoc(coords)
          fetchWeather(coords[0], coords[1])
        },
        (err) => {
          console.warn('Geolocation failed, fallback to Lahore', err)
          fetchWeather(DEFAULT_CENTER[0], DEFAULT_CENTER[1])
        }
      );
    } else {
      fetchWeather(DEFAULT_CENTER[0], DEFAULT_CENTER[1])
    }
  }, [])

  const fetchWeather = async (lat, lon, label = '') => {
    setLoading(true)
    try {
      const data = await getCurrentWeather(lat, lon)
      if (label) data.displayName = label
      setWeatherData(data)
      setSelectedLoc([lat, lon])
      
      // Simulate AQI value based on temperature
      const simulatedAqi = lat % 2 === 0 ? 'Good' : 'Moderate'
      setAqiVal(simulatedAqi)
    } catch (err) {
      console.error('Map fetchWeather failed', err)
    } finally {
      setLoading(false)
    }
  }

  const handleMapClick = (latlng) => {
    fetchWeather(latlng.lat, latlng.lng)
  }

  const handleLocationSelect = (city) => {
    const coords = [city.lat, city.lon]
    setCenterLoc(coords)
    fetchWeather(city.lat, city.lon, city.name)
  }

  // Adjust statistics based on selected forecast timeline step
  const getTimelineAdjustedStats = () => {
    if (!weatherData) return null
    const offset = [0, 3, 6, 12, 24][timelineIndex]
    if (offset === 0) return weatherData

    // Simulate weather forecast shifts based on hours ahead
    const tempShift = Math.sin(offset) * 2.5
    const humidityShift = Math.cos(offset) * 10
    
    return {
      ...weatherData,
      temp: weatherData.temp + tempShift,
      feelsLike: weatherData.feelsLike + tempShift,
      humidity: Math.max(10, Math.min(100, weatherData.humidity + Math.round(humidityShift))),
      windSpeed: Math.max(0.5, weatherData.windSpeed + tempShift * 0.3)
    }
  }

  const activeStats = getTimelineAdjustedStats()

  // Overlay tile styling configurations
  const tileLayerClass = 
    activeLayer === 'clouds_new' ? 'clouds-tile-layer' :
    activeLayer === 'precipitation_new' ? 'rain-tile-layer' : ''

  return (
    <div className="relative w-full h-[82vh] min-h-[580px] rounded-3xl overflow-hidden border border-white/10 shadow-2xl select-none bg-[#111315]">
      
      {/* 1. Leaflet Interactive Container */}
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={3}
        className="w-full h-full z-0"
        zoomControl={false}
      >
        <MapController 
          center={centerLoc} 
          zoomTrigger={zoomTrigger} 
          setMap={setMapInstance} 
        />
        
        {/* Click events list */}
        <TileLayer
          attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          eventHandlers={{
            click: (e) => handleMapClick(e.latlng)
          }}
        />

        {/* Selected Layer Overlay */}
        {API_KEY && activeLayer !== 'storm' && activeLayer !== 'aqi' && (
          <TileLayer
            key={activeLayer}
            className={tileLayerClass}
            url={`https://tile.openweathermap.org/map/${activeLayer}/{z}/{x}/{y}.png?appid=${API_KEY}`}
            opacity={0.55}
            attribution='&copy; <a href="https://openweathermap.org/">OpenWeatherMap</a>'
          />
        )}

        {/* Animated wind SVG polyline layers */}
        {activeLayer === 'wind_new' && windPaths.map((path, idx) => (
          <Polyline 
            key={idx} 
            positions={path} 
            pathOptions={{ className: 'wind-particle-line', weight: 1.5 }} 
          />
        ))}

        {/* Storm tracking nodes & markers */}
        {activeLayer === 'storm' && storms.map((storm, idx) => (
          <div key={idx}>
            <Polyline 
              positions={storm.track} 
              pathOptions={{ color: '#ef4444', dashArray: '4 4', weight: 1.5 }} 
            />
            <Marker position={storm.coords} icon={stormIcon}>
              <Popup className="custom-weather-popup" closeButton={false}>
                <div className="glass-popup-content px-3 py-2 text-xs font-bold flex flex-col gap-0.5 min-w-[130px]">
                  <div className="flex items-center gap-1.5 text-red-400">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    <span>{storm.name}</span>
                  </div>
                  <span className="text-[10px] text-[#9CA3AF]">Category 4 Storm</span>
                </div>
              </Popup>
            </Marker>
          </div>
        ))}

        {/* Click location popup marker */}
        {selectedLoc && activeStats && (
          <Marker position={selectedLoc}>
            <Popup className="custom-weather-popup" closeButton={false}>
              <div className="glass-popup-content p-4 min-w-[170px] flex flex-col gap-1.5">
                <div className="flex items-center justify-between border-b border-white/5 pb-1">
                  <h4 className="font-extrabold text-sm truncate max-w-[110px]">
                    {activeStats.displayName || activeStats.cityName}
                  </h4>
                  <WeatherIcon 
                    condition={activeStats.weatherMain} 
                    iconCode={activeStats.icon} 
                    className="h-5 w-5 text-white" 
                  />
                </div>
                <div className="text-2xl font-black">{Math.round(activeStats.temp)}°</div>
                <div className="text-[10px] font-bold text-[#9CA3AF] uppercase truncate mt-0.5">{activeStats.description}</div>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>

      {/* 2. Floating Top Search & Layers Panel */}
      <div className="absolute top-4 left-4 right-4 z-[400] flex justify-between items-start pointer-events-none gap-4">
        {/* Left Search input */}
        <div className="pointer-events-auto">
          <LocationSearch onLocationSelect={handleLocationSelect} />
        </div>
        
        {/* Right Layer Select */}
        <div className="pointer-events-auto">
          <LayerSelector activeLayer={activeLayer} onLayerChange={setActiveLayer} />
        </div>
      </div>

      {/* 3. Floating Bottom Controls & Timeline */}
      <div className="absolute bottom-4 left-4 right-4 z-[400] flex flex-col md:flex-row md:justify-between md:items-end pointer-events-none gap-4">
        {/* Left Timeline Slider */}
        <div className="pointer-events-auto w-full md:w-auto">
          <RadarTimeline activeIndex={timelineIndex} onTimelineChange={setTimelineIndex} />
        </div>

        {/* Right Zoom locates */}
        <div className="pointer-events-auto self-end">
          <MapControls
            onZoomIn={() => setZoomTrigger({ type: 'in', ts: Date.now() })}
            onZoomOut={() => setZoomTrigger({ type: 'out', ts: Date.now() })}
            onLocate={() => {
              if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition((pos) => {
                  setCenterLoc([pos.coords.latitude, pos.coords.longitude])
                })
              }
            }}
          />
        </div>
      </div>

      {/* 4. Left Weather Information Panel (Desktop/Tablet) */}
      <AnimatePresence>
        {activeStats && !loading && (
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ type: 'spring', stiffness: 100 }}
            className="hidden md:flex flex-col justify-between absolute left-4 top-20 bottom-24 w-[260px] glass-card rounded-[24px] p-5 z-[350] border border-white/5 text-white"
          >
            <div>
              {/* Location details */}
              <div className="flex items-center gap-1.5 text-[#9CA3AF] mb-2">
                <MapPin className="h-3.5 w-3.5 text-orange-400" />
                <span className="text-[9px] uppercase font-bold tracking-widest">Active Marker</span>
              </div>
              <h3 className="text-lg font-black tracking-tight leading-tight truncate">
                {activeStats.displayName || activeStats.cityName}
                {activeStats.country && <span className="text-xs font-semibold text-[#9CA3AF] ml-1">, {activeStats.country}</span>}
              </h3>
              
              <div className="flex items-center justify-between mt-4 pb-4 border-b border-white/5">
                <div>
                  <div className="text-3xl font-black leading-none">{formatTemp(activeStats.temp, false)}°</div>
                  <div className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wide mt-1.5">
                    Feels like {formatTemp(activeStats.feelsLike, true)}
                  </div>
                </div>
                <div className="flex items-center justify-center p-2 rounded-xl bg-white/5 border border-white/5">
                  <WeatherIcon 
                    condition={activeStats.weatherMain} 
                    iconCode={activeStats.icon} 
                    className="h-10 w-10 text-white" 
                  />
                </div>
              </div>
            </div>

            {/* Metrics parameters list */}
            <div className="space-y-3.5 my-4 text-xs font-bold leading-normal">
              <div className="flex justify-between items-center text-[#9CA3AF]">
                <span className="flex items-center gap-1"><Wind className="h-3.5 w-3.5" /> Wind</span>
                <span className="text-white">{formatWind(activeStats.windSpeed)} ({activeStats.windDir || '—'})</span>
              </div>
              <div className="flex justify-between items-center text-[#9CA3AF]">
                <span className="flex items-center gap-1"><Droplets className="h-3.5 w-3.5" /> Humidity</span>
                <span className="text-white">{activeStats.humidity}%</span>
              </div>
              <div className="flex justify-between items-center text-[#9CA3AF]">
                <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> Visibility</span>
                <span className="text-white">{activeStats.visibility != null ? `${activeStats.visibility.toFixed(1)} km` : '—'}</span>
              </div>
              <div className="flex justify-between items-center text-[#9CA3AF]">
                <span className="flex items-center gap-1"><Gauge className="h-3.5 w-3.5" /> Pressure</span>
                <span className="text-white">{activeStats.pressure} hPa</span>
              </div>
            </div>

            {/* AQI Indicator footer */}
            <div className="pt-3 border-t border-white/5 flex justify-between items-center">
              <span className="text-[9px] uppercase font-bold tracking-widest text-[#9CA3AF]">Air Quality</span>
              <span className="text-[10px] font-extrabold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 uppercase tracking-wider">
                {aqiVal}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. Mobile Slide-Up Bottom Sheet Panel (screen < md) */}
      <AnimatePresence>
        {activeStats && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="md:hidden fixed bottom-20 left-4 right-4 rounded-3xl p-5 bg-[#111315]/90 border border-white/10 backdrop-blur-md shadow-2xl z-[350] text-white flex flex-col gap-3"
          >
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-extrabold tracking-tight truncate max-w-[180px]">
                  {activeStats.displayName || activeStats.cityName}
                </h3>
                <span className="text-[10px] text-[#9CA3AF] capitalize">{activeStats.description}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-2xl font-black">{Math.round(activeStats.temp)}°</span>
                <WeatherIcon 
                  condition={activeStats.weatherMain} 
                  iconCode={activeStats.icon} 
                  className="h-8 w-8 text-white" 
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3.5 text-[11px] font-bold text-[#9CA3AF] border-t border-white/5 pt-3">
              <div className="flex justify-between">
                <span>Wind</span>
                <span className="text-white font-semibold">{formatWind(activeStats.windSpeed)}</span>
              </div>
              <div className="flex justify-between">
                <span>Humidity</span>
                <span className="text-white font-semibold">{activeStats.humidity}%</span>
              </div>
              <div className="flex justify-between">
                <span>Pressure</span>
                <span className="text-white font-semibold">{activeStats.pressure} hPa</span>
              </div>
              <div className="flex justify-between">
                <span>AQI</span>
                <span className="text-emerald-400 font-extrabold uppercase">{aqiVal}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global map loading overlay */}
      {loading && (
        <div className="absolute inset-0 z-[600] bg-[#111315]/50 backdrop-blur-sm flex items-center justify-center">
          <div className="text-white text-xs font-semibold flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/5 bg-black/40">
            <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            Querying Region...
          </div>
        </div>
      )}
    </div>
  )
}

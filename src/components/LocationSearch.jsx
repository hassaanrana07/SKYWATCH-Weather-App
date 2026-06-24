import { useState, useEffect, useRef } from 'react'
import { Search, MapPin } from 'lucide-react'
import { searchCities } from '../services/weatherService.js'

export function LocationSearch({ onLocationSelect }) {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [loading, setLoading] = useState(false)
  const wrapperRef = useRef(null)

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
      if (query && query.trim().length >= 2 && showSuggestions) {
        setLoading(true)
        const results = await searchCities(query)
        setSuggestions(results)
        setLoading(false)
      } else {
        setSuggestions([])
      }
    }, 250)

    return () => clearTimeout(delayDebounceFn)
  }, [query, showSuggestions])

  const handleSelect = (city) => {
    onLocationSelect({
      lat: city.lat,
      lon: city.lon,
      name: city.name,
      country: city.country,
      state: city.state
    })
    setQuery(`${city.name}, ${city.country}`)
    setShowSuggestions(false)
  }

  return (
    <div ref={wrapperRef} className="relative w-full max-w-[240px] sm:max-w-xs z-[500]">
      <div className="relative group">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9CA3AF] group-focus-within:text-white transition-colors duration-200" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setShowSuggestions(true)
          }}
          onFocus={() => setShowSuggestions(true)}
          placeholder="Search map location..."
          className="w-full rounded-full border border-white/10 bg-black/40 backdrop-blur-md pl-10 pr-4 py-2 text-sm text-white placeholder:text-[#9CA3AF] outline-none focus:border-white/20 focus:bg-black/60 focus:ring-2 focus:ring-white/5 transition-all duration-300 shadow-lg"
          autoComplete="off"
        />
      </div>
      
      {showSuggestions && (suggestions.length > 0 || loading) && (
        <div className="absolute z-[550] left-0 right-0 mt-2 rounded-2xl border border-white/10 bg-[#111315]/95 py-1.5 shadow-2xl backdrop-blur-2xl max-h-48 overflow-y-auto custom-scrollbar">
          {loading ? (
            <div className="px-4 py-2 text-xs text-[#9CA3AF]">Searching...</div>
          ) : (
            suggestions.map((city, idx) => (
              <button
                key={`${city.lat}-${city.lon}-${idx}`}
                type="button"
                onClick={() => handleSelect(city)}
                className="w-full text-left px-4 py-2 text-xs text-[#EAEAEA] hover:bg-white/5 transition font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <MapPin className="h-3.5 w-3.5 text-orange-400 flex-shrink-0" />
                <span className="truncate">
                  {city.name}
                  {city.state && <span className="text-[#9CA3AF] font-medium">, {city.state}</span>}
                  <span className="text-[#9CA3AF] font-medium">, {city.country}</span>
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}

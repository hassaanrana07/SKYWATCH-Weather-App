import { useState, useEffect, useRef } from 'react'
import { searchCities } from '../services/weatherService.js'

export function DashboardSearchBar({ value, onChange, onSubmit, loading, disabled, onLocate }) {
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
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
      if (value && value.trim().length >= 2 && showSuggestions) {
        setIsSearching(true)
        const results = await searchCities(value)
        setSuggestions(results)
        setIsSearching(false)
      } else {
        setSuggestions([])
      }
    }, 200)

    return () => clearTimeout(delayDebounceFn)
  }, [value, showSuggestions])

  const handleSelect = (city) => {
    const fullName = `${city.name}, ${city.country}`
    onChange(fullName)
    setShowSuggestions(false)
    // Optional: auto submit
    // setTimeout(onSubmit, 0)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setShowSuggestions(false)
    onSubmit()
  }

  return (
    <div ref={wrapperRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <input
            value={value}
            onChange={(e) => {
              onChange(e.target.value)
              setShowSuggestions(true)
            }}
            onFocus={() => setShowSuggestions(true)}
            placeholder="Search for a city (e.g., Lahore)…"
            className="w-full rounded-xl border border-slate-200/90 bg-white pl-4 pr-12 py-3 text-slate-900 outline-none ring-0 transition placeholder:text-slate-400 focus:border-blue-500/60 focus:ring-4 focus:ring-blue-500/15 dark:border-white/10 dark:bg-slate-900/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-500/50 dark:focus:ring-blue-500/20"
            autoComplete="off"
          />
          {onLocate && (
            <button
              type="button"
              onClick={onLocate}
              title="Use current location"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          )}
          {showSuggestions && (suggestions.length > 0 || isSearching) && (
            <div className="absolute z-50 mt-2 w-full rounded-xl border border-slate-200/90 bg-white py-2 shadow-xl dark:border-white/10 dark:bg-slate-900">
              {isSearching ? (
                <div className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">Loading suggestions...</div>
              ) : (
                suggestions.map((city, idx) => (
                  <button
                    key={`${city.lat}-${city.lon}-${idx}`}
                    type="button"
                    onClick={() => handleSelect(city)}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition"
                  >
                    <span className="font-medium text-slate-900 dark:text-white">{city.name}</span>
                    {city.state && <span className="text-slate-500 dark:text-slate-400">, {city.state}</span>}
                    <span className="text-slate-500 dark:text-slate-400">, {city.country}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
        <button
          type="submit"
          disabled={disabled || loading}
          className="rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Searching…' : 'Search'}
        </button>
      </form>
    </div>
  )
}

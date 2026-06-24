import { useFavorites } from '../hooks/useFavorites.js'
import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'

export function FavoritesPage() {
  const { favorites, removeFavorite } = useFavorites()
  const navigate = useNavigate()
  const [animatedFavorites, setAnimatedFavorites] = useState([])

  // Simple entry animation
  useEffect(() => {
    if (favorites.length > 0) {
      setAnimatedFavorites(favorites)
    }
  }, [favorites])

  const handleSelectCity = (city) => {
    navigate('/', { state: { favoriteCity: city } })
  }

  const handleRemove = (city, e) => {
    e.stopPropagation()
    removeFavorite(city)
    setAnimatedFavorites(animatedFavorites.filter(c => c !== city))
  }

  return (
    <div className="space-y-8 animate-fade-in mx-auto max-w-4xl px-4 pt-6 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Your Favorites</h1>
      </div>
      
      {animatedFavorites.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300/90 bg-white/60 p-12 text-center shadow-sm backdrop-blur dark:border-white/15 dark:bg-slate-900/40">
          <div className="text-4xl mb-4">⭐</div>
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-2">No favorites yet</h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
            Search for a city on the Dashboard and click the star icon to add it here.
          </p>
          <button
            onClick={() => navigate('/')}
            className="mt-6 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:brightness-110"
          >
            Go to Dashboard
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {animatedFavorites.map((city) => (
            <div
              key={city}
              onClick={() => handleSelectCity(city)}
              className="group relative cursor-pointer overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-md hover:border-blue-400/50 dark:border-white/10 dark:bg-slate-900/80 dark:hover:border-blue-500/40"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white truncate pr-8">
                  {city}
                </h3>
                <button
                  onClick={(e) => handleRemove(city, e)}
                  className="absolute right-4 top-5 rounded-full p-1.5 text-yellow-500 opacity-0 transition-opacity hover:bg-slate-100 group-hover:opacity-100 dark:hover:bg-slate-800"
                  title="Remove from favorites"
                >
                  <span className="text-xl leading-none">★</span>
                </button>
              </div>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Click to view weather</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

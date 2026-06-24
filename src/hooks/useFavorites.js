import { useState, useEffect } from 'react'

const FAVORITES_KEY = 'skywatch_favorites'

export function useFavorites() {
  const [favorites, setFavorites] = useState(() => {
    try {
      const stored = localStorage.getItem(FAVORITES_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
  }, [favorites])

  const addFavorite = (city) => {
    if (!favorites.includes(city)) {
      setFavorites([...favorites, city])
    }
  }

  const removeFavorite = (city) => {
    setFavorites(favorites.filter(c => c !== city))
  }

  const isFavorite = (city) => favorites.includes(city)

  const toggleFavorite = (city) => {
    if (isFavorite(city)) removeFavorite(city)
    else addFavorite(city)
  }

  return { favorites, addFavorite, removeFavorite, isFavorite, toggleFavorite }
}

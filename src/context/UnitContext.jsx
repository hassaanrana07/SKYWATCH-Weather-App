import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'

const UnitContext = createContext(null)
const STORAGE_KEY = 'skywatch_unit'

export function UnitProvider({ children }) {
  const [unit, setUnitState] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored === 'metric' || stored === 'imperial') return stored
    } catch {
      /* ignore */
    }
    return 'metric' // default to metric (Celsius, m/s)
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, unit)
    } catch {
      /* ignore */
    }
  }, [unit])

  const toggleUnit = useCallback(() => {
    setUnitState((prev) => (prev === 'metric' ? 'imperial' : 'metric'))
  }, [])

  const convertTemp = useCallback(
    (celsius) => {
      if (celsius == null) return null
      if (unit === 'metric') return celsius
      return (celsius * 9) / 5 + 32
    },
    [unit]
  )

  const formatTemp = useCallback(
    (celsius, showSymbol = true) => {
      if (celsius == null) return '—'
      const converted = convertTemp(celsius)
      const rounded = Math.round(converted)
      return showSymbol ? `${rounded}°${unit === 'metric' ? 'C' : 'F'}` : `${rounded}°`
    },
    [unit, convertTemp]
  )

  const convertWind = useCallback(
    (mps) => {
      if (mps == null) return null
      if (unit === 'metric') return mps
      return mps * 2.23694 // m/s to mph
    },
    [unit]
  )

  const formatWind = useCallback(
    (mps) => {
      if (mps == null) return '—'
      const converted = convertWind(mps)
      if (unit === 'metric') {
        return `${converted.toFixed(1)} m/s`
      } else {
        return `${converted.toFixed(1)} mph`
      }
    },
    [unit, convertWind]
  )

  const value = useMemo(
    () => ({
      unit,
      setUnit: setUnitState,
      toggleUnit,
      convertTemp,
      formatTemp,
      convertWind,
      formatWind,
    }),
    [unit, toggleUnit, convertTemp, formatTemp, convertWind, formatWind]
  )

  return <UnitContext.Provider value={value}>{children}</UnitContext.Provider>
}

export function useUnit() {
  const context = useContext(UnitContext)
  if (!context) {
    throw new Error('useUnit must be used within a UnitProvider')
  }
  return context
}

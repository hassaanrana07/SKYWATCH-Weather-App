import axios from 'axios'
import { API_KEY } from '../config.js'
import { getErrorMessage } from '../utils/weatherErrors.js'
import { windDirectionFromDeg } from '../utils/formatters.js'

const GEO = 'https://api.openweathermap.org/geo/1.0/direct'
const WEATHER = 'https://api.openweathermap.org/data/2.5/weather'
const FORECAST = 'https://api.openweathermap.org/data/2.5/forecast'
const ONECALL = 'https://api.openweathermap.org/data/3.0/onecall'
const TIMEMACHINE = 'https://api.openweathermap.org/data/3.0/onecall/timemachine'
const AIR_POLLUTION = 'https://api.openweathermap.org/data/2.5/air_pollution'
const AIR_POLLUTION_FORECAST = 'https://api.openweathermap.org/data/2.5/air_pollution/forecast'

const REVERSE_GEO = 'https://api.openweathermap.org/geo/1.0/reverse'

function assertKey() {
  if (!API_KEY) {
    const err = new Error('Missing API key')
    err.userMessage = 'Add VITE_OWM_API_KEY to your .env file.'
    throw err
  }
}

/**
 * Geocoding: city name → coordinates
 * @returns {{ lat: number, lon: number, name: string, country: string }}
 */
export async function getCoordinates(cityName) {
  assertKey()
  try {
    const { data } = await axios.get(GEO, {
      params: { q: cityName, limit: 1, appid: API_KEY },
    })
    if (!data?.length) {
      const e = new Error('City not found')
      e.userMessage = 'City not found. Try another name or spelling.'
      e.isNotFound = true
      throw e
    }
    const c = data[0]
    return {
      lat: c.lat,
      lon: c.lon,
      name: c.name,
      country: c.country || '',
    }
  } catch (err) {
    console.error('getCoordinates', err)
    if (err.userMessage) throw err
    const e = new Error(getErrorMessage(err))
    e.cause = err
    throw e
  }
}

/**
 * Reverse Geocoding: coordinates → city name
 * @returns {string}
 */
export async function getCityNameFromCoords(lat, lon) {
  assertKey()
  try {
    const { data } = await axios.get(REVERSE_GEO, {
      params: { lat, lon, limit: 1, appid: API_KEY },
    })
    if (!data?.length) {
      const e = new Error('Location not resolved')
      e.userMessage = 'Could not determine the city name at these coordinates.'
      throw e
    }
    return data[0].name
  } catch (err) {
    console.error('getCityNameFromCoords', err)
    if (err.userMessage) throw err
    const e = new Error(getErrorMessage(err))
    e.cause = err
    throw e
  }
}


export async function searchCities(query) {
  if (!query || !query.trim()) return []
  assertKey()
  try {
    const { data } = await axios.get(GEO, {
      params: { q: query.trim(), limit: 5, appid: API_KEY },
    })
    return data.map(c => ({
      name: c.name,
      country: c.country || '',
      state: c.state || '',
      lat: c.lat,
      lon: c.lon
    }))
  } catch (err) {
    console.error('searchCities', err)
    return []
  }
}

function parseCurrent(data) {
  const w = data.weather?.[0]
  return {
    cityName: data.name,
    country: data.sys?.country || '',
    dt: data.dt,
    timezone: data.timezone || 0,
    temp: data.main?.temp,
    feelsLike: data.main?.feels_like,
    humidity: data.main?.humidity,
    pressure: data.main?.pressure,
    visibility: data.visibility != null ? data.visibility / 1000 : null,
    windSpeed: data.wind?.speed,
    windDeg: data.wind?.deg,
    windDir: windDirectionFromDeg(data.wind?.deg),
    description: w?.description || '',
    icon: w?.icon || '',
    weatherMain: w?.main || '',
    weatherId: w?.id,
    sunrise: data.sys?.sunrise,
    sunset: data.sys?.sunset,
    clouds: data.clouds?.all ?? 0,
    coord: { lat: data.coord?.lat, lon: data.coord?.lon },
  }
}

export async function getCurrentWeather(lat, lon) {
  assertKey()
  try {
    const { data } = await axios.get(WEATHER, {
      params: { lat, lon, units: 'metric', appid: API_KEY },
    })
    return parseCurrent(data)
  } catch (err) {
    console.error('getCurrentWeather', err)
    const e = new Error(getErrorMessage(err))
    e.cause = err
    throw e
  }
}

/** @returns {Array<object>} 3-hour forecast list items (raw-ish parsed) */
export async function getForecast5Day(lat, lon) {
  assertKey()
  try {
    const { data } = await axios.get(FORECAST, {
      params: { lat, lon, units: 'metric', appid: API_KEY },
    })
    const list = data.list || []
    return list.map((item) => {
      const w = item.weather?.[0]
      return {
        dt: item.dt,
        temp: item.main?.temp,
        tempMin: item.main?.temp_min,
        tempMax: item.main?.temp_max,
        humidity: item.main?.humidity,
        windSpeed: item.wind?.speed,
        pop: item.pop != null ? Math.round(item.pop * 100) : null,
        description: w?.description || '',
        icon: w?.icon || '',
      }
    })
  } catch (err) {
    console.error('getForecast5Day', err)
    const e = new Error(getErrorMessage(err))
    e.cause = err
    throw e
  }
}

/** @returns {{ hourly: Array, daily: Array }} from One Call 3.0 */
export async function getOneCall(lat, lon) {
  assertKey()
  try {
    const { data } = await axios.get(ONECALL, {
      params: {
        lat,
        lon,
        exclude: 'minutely,alerts',
        units: 'metric',
        appid: API_KEY,
      },
    })
    const hourly = (data.hourly || []).map((h) => {
      const w = h.weather?.[0]
      return {
        dt: h.dt,
        temp: h.temp,
        humidity: h.humidity,
        windSpeed: h.wind_speed,
        pop: h.pop != null ? Math.round(h.pop * 100) : null,
        uvi: h.uvi,
        description: w?.description || '',
        icon: w?.icon || '',
      }
    })
    const daily = (data.daily || []).map((d) => {
      const w = d.weather?.[0]
      return {
        dt: d.dt,
        sunrise: d.sunrise,
        sunset: d.sunset,
        min: d.temp?.min,
        max: d.temp?.max,
        humidity: d.humidity,
        uvi: d.uvi,
        description: w?.description || '',
        icon: w?.icon || '',
        windSpeed: d.wind_speed,
        pop: d.pop != null ? Math.round(d.pop * 100) : null,
      }
    })
    return { hourly, daily }
  } catch (err) {
    console.error('getOneCall', err)
    const e = new Error(getErrorMessage(err))
    e.cause = err
    throw e
  }
}

export async function getAirPollution(lat, lon) {
  assertKey()
  try {
    const { data } = await axios.get(AIR_POLLUTION, {
      params: { lat, lon, appid: API_KEY },
    })
    const first = data.list?.[0]
    return {
      dt: first?.dt,
      aqi: first?.main?.aqi,
      components: first?.components || null,
    }
  } catch (err) {
    console.error('getAirPollution', err)
    const e = new Error(getErrorMessage(err))
    e.cause = err
    throw e
  }
}

/** @returns {Array<{ dt: number, aqi: number }>} */
export async function getAirPollutionForecast(lat, lon) {
  assertKey()
  try {
    const { data } = await axios.get(AIR_POLLUTION_FORECAST, {
      params: { lat, lon, appid: API_KEY },
    })
    return (data.list || []).map((item) => ({
      dt: item.dt,
      aqi: item.main?.aqi,
    }))
  } catch (err) {
    console.error('getAirPollutionForecast', err)
    const e = new Error(getErrorMessage(err))
    e.cause = err
    throw e
  }
}

/** Historical / timemachine — hourly for that calendar day */
export async function getHistoricalWeather(lat, lon, unixTimestamp) {
  assertKey()
  try {
    const { data } = await axios.get(TIMEMACHINE, {
      params: {
        lat,
        lon,
        dt: unixTimestamp,
        units: 'metric',
        appid: API_KEY,
      },
    })
    const raw =
      Array.isArray(data.data) ? data.data : Array.isArray(data.hourly) ? data.hourly : []
    const hourly = raw.map((h) => {
      const w = h.weather?.[0]
      return {
        dt: h.dt,
        temp: h.temp,
        humidity: h.humidity,
        windSpeed: h.wind_speed,
        description: w?.description || '',
        icon: w?.icon || '',
      }
    })
    return hourly
  } catch (err) {
    console.error('getHistoricalWeather', err)
    const e = new Error(getErrorMessage(err))
    e.cause = err
    throw e
  }
}

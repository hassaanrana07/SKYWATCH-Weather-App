export function getWeatherRecommendation({ temp, description, humidity, windSpeed, aqi }) {
  const lowercaseDesc = (description || '').toLowerCase()
  const tips = []
  let apparel = ''
  let activity = ''
  let badgeText = 'Comfortable'
  let badgeColor = 'bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/20'

  // Weather types
  const isRainy = lowercaseDesc.includes('rain') || lowercaseDesc.includes('drizzle') || lowercaseDesc.includes('shower')
  const isSnowy = lowercaseDesc.includes('snow') || lowercaseDesc.includes('sleet') || lowercaseDesc.includes('flurry')
  const isStormy = lowercaseDesc.includes('thunderstorm') || lowercaseDesc.includes('storm')

  // Temperature ranges (in Celsius)
  if (temp < 0) {
    badgeText = 'Freezing'
    badgeColor = 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20'
    apparel = 'Heavy winter coat, thermal layers, gloves, and a warm hat.'
    activity = 'Best to limit outdoor activities. Stay warm indoors.'
    tips.push('Watch out for black ice on paths and roads.')
  } else if (temp < 10) {
    badgeText = 'Cold'
    badgeColor = 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20'
    apparel = 'Warm jacket or winter coat, sweater, pants, and boots.'
    activity = 'Bundle up for outdoor walks. Keep workouts moderately short.'
    tips.push('Layering is key; you can remove layers if you warm up.')
  } else if (temp < 20) {
    badgeText = 'Cool'
    badgeColor = 'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/20'
    apparel = 'Light jacket, pullover, or long-sleeved shirt with pants.'
    activity = 'Perfect weather for outdoor runs, biking, or a brisk walk.'
    tips.push('Excellent outdoor conditions for sports and physical activities.')
  } else if (temp < 28) {
    badgeText = 'Warm'
    badgeColor = 'bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/20'
    apparel = 'T-shirt, shorts, sunglasses, and breathable clothing.'
    activity = 'Highly suitable for outdoor picnics, parks, and leisure.'
    tips.push('Apply sunscreen (SPF 30+) if staying under direct sunlight.')
  } else {
    badgeText = 'Hot'
    badgeColor = 'bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/20'
    apparel = 'Lightweight clothing, hat, sunglasses, and sunscreen.'
    activity = 'Avoid heavy exercise in the afternoon. Seek shade or air conditioning.'
    tips.push('Drink plenty of water to stay hydrated. Don’t wait until you are thirsty.')
  }

  // Condition overrides
  if (isRainy) {
    badgeText = 'Rainy'
    badgeColor = 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20'
    apparel = 'Waterproof rain jacket, boots, or an umbrella.'
    activity = 'Outdoor activities are wet; indoor recreation is recommended.'
    tips.push('Roads may be slippery. Drive with extra care.')
  } else if (isSnowy) {
    badgeText = 'Snowy'
    badgeColor = 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20'
    apparel = 'Insulated winter gear, waterproof boots, and gloves.'
    activity = 'Fun for snow sports, but dress warmly to prevent wind chill.'
    tips.push('Expect potential transit delays due to snowfall.')
  } else if (isStormy) {
    badgeText = 'Stormy'
    badgeColor = 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20'
    apparel = 'Waterproof clothing. Stay inside if possible.'
    activity = 'Strictly indoor activities. Cancel outdoor plans.'
    tips.push('Stay away from windows. Unplug delicate electrical appliances.')
  }

  // Wind speeds (m/s)
  if (windSpeed > 8) {
    tips.push('Windy conditions. Watch out for flying debris.')
    if (!isStormy && !isRainy && !isSnowy) {
      badgeText = 'Windy'
      badgeColor = 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20'
    }
  }

  // Humidity conditions
  if (humidity > 80 && temp > 25) {
    tips.push('High humidity. Sweating is less effective, so pace yourself.')
  }

  // AQI alerts (1 = Good, 5 = Very Poor)
  if (aqi >= 4) {
    tips.push('Air quality is low. Limit prolonged outdoor exposure, especially for sensitive groups.')
  }

  if (tips.length === 0) {
    tips.push('Weather conditions are stable. Enjoy your day!')
  }

  return {
    apparel,
    activity,
    checklist: tips,
    badgeText,
    badgeColor,
  }
}

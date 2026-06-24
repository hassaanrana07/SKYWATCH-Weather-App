import { 
  Sun, 
  Moon, 
  Cloud, 
  CloudRain, 
  CloudDrizzle, 
  CloudLightning, 
  Snowflake, 
  CloudFog,
  Wind
} from 'lucide-react'

export function WeatherIcon({ condition, iconCode, className = "h-6 w-6", size }) {
  const code = iconCode || ''
  const isNight = code.endsWith('n')
  const cond = (condition || '').toLowerCase()

  // Match specific string queries
  if (cond.includes('thunderstorm') || cond.includes('storm')) {
    return <CloudLightning className={className} size={size} />
  }
  if (cond.includes('drizzle')) {
    return <CloudDrizzle className={className} size={size} />
  }
  if (cond.includes('rain')) {
    return <CloudRain className={className} size={size} />
  }
  if (cond.includes('snow')) {
    return <Snowflake className={className} size={size} />
  }
  if (cond.includes('fog') || cond.includes('mist') || cond.includes('haze') || cond.includes('smoke') || cond.includes('dust')) {
    return <CloudFog className={className} size={size} />
  }
  if (cond.includes('wind') || cond.includes('squall') || cond.includes('tornado')) {
    return <Wind className={className} size={size} />
  }
  if (cond.includes('clear') || cond.includes('sunny')) {
    return isNight ? <Moon className={className} size={size} /> : <Sun className={className} size={size} />
  }
  if (cond.includes('cloud')) {
    return <Cloud className={className} size={size} />
  }

  // Fallback to code prefixes
  const prefix = code.slice(0, 2)
  switch (prefix) {
    case '01':
      return isNight ? <Moon className={className} size={size} /> : <Sun className={className} size={size} />
    case '02':
    case '03':
    case '04':
      return <Cloud className={className} size={size} />
    case '09':
    case '10':
      return <CloudRain className={className} size={size} />
    case '11':
      return <CloudLightning className={className} size={size} />
    case '13':
      return <Snowflake className={className} size={size} />
    case '50':
      return <CloudFog className={className} size={size} />
    default:
      return isNight ? <Moon className={className} size={size} /> : <Sun className={className} size={size} />
  }
}

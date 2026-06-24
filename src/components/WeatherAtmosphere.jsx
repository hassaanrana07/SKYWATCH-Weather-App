function classify(main, icon) {
  const m = (main || '').toLowerCase()
  if (m.includes('thunder')) return 'storm'
  if (m.includes('drizzle') || m.includes('rain')) return 'rain'
  if (m.includes('snow')) return 'snow'
  if (m.includes('mist') || m.includes('fog') || m.includes('haze') || m.includes('smoke')) return 'fog'
  if (m.includes('cloud')) return 'clouds'
  if (icon && String(icon).endsWith('n')) return 'night_clear'
  return 'clear'
}

/**
 * Decorative background layer — CSS-only motion for performance.
 */
export function WeatherAtmosphere({ weatherMain, icon }) {
  const v = classify(weatherMain, icon)
  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-90 dark:opacity-100"
      aria-hidden
    >
      <div className="atmosphere-base" />
      {v === 'clear' ? (
        <>
          <div className="atmosphere-sun" />
          <div className="atmosphere-ray" />
        </>
      ) : null}
      {v === 'night_clear' ? (
        <>
          <div className="atmosphere-moon" />
          <div className="atmosphere-stars" />
        </>
      ) : null}
      {v === 'clouds' || v === 'storm' ? (
        <>
          <div className="atmosphere-cloud c1" />
          <div className="atmosphere-cloud c2" />
          <div className="atmosphere-cloud c3" />
        </>
      ) : null}
      {v === 'rain' || v === 'storm' ? <div className="atmosphere-rain" /> : null}
      {v === 'snow' ? <div className="atmosphere-snow" /> : null}
      {v === 'fog' ? <div className="atmosphere-fog" /> : null}
    </div>
  )
}

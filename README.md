# SkyWatch

SkyWatch is a dark-themed weather dashboard built with React and Vite. It shows current conditions, a 24-hour snapshot from the 3-hour forecast, up to eight daily outlooks from One Call 3.0, city comparison, and historical or future-day views with optional PDF exports.

## Features

- **Authentication (local):** Sign up and sign in with credentials stored in `localStorage`; protected routes for the main app.
- **Dashboard:** City search with remembered last city, current weather card, next 24 hours (eight 3-hour slots), daily section (One Call daily, with note about the 8-day limit), PDF report download.
- **Compare cities:** Side-by-side metrics, relative badges (warmer / more humid / windier), and a small SVG temperature comparison for the next 3-hour steps.
- **History:** Pick a city and any date; past days use One Call timemachine, today/future use the 5-day forecast filtered by local date; summary stats and PDF export.
- **UX:** Dismissible error banners, loading spinners, skeletons on first load, responsive layout, and glass-style cards.

## Setup

1. **Clone / open** the `skywatch` project folder.
2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment**

   Copy `.env.example` to `.env` and set your OpenWeatherMap key:

   ```bash
   VITE_OWM_API_KEY=your_actual_api_key
   ```

4. **Run the dev server**

   ```bash
   npm run dev
   ```

5. **Production build**

   ```bash
   npm run build
   npm run preview
   ```

## API endpoints used

| Purpose | Endpoint |
| --- | --- |
| Geocoding | `GET https://api.openweathermap.org/geo/1.0/direct` |
| Current weather | `GET https://api.openweathermap.org/data/2.5/weather` |
| 5-day / 3-hour forecast | `GET https://api.openweathermap.org/data/2.5/forecast` |
| One Call 3.0 | `GET https://api.openweathermap.org/data/3.0/onecall` |
| Historical (timemachine) | `GET https://api.openweathermap.org/data/3.0/onecall/timemachine` |

Icons use OpenWeather’s CDN: `https://openweathermap.org/img/wn/{icon}@2x.png`.

> **Note:** One Call 3.0 (including timemachine) may require the appropriate OpenWeather subscription. The app surfaces API errors clearly when a feature is not enabled for your key.

## Screenshots

_Add screenshots of the Dashboard, Compare, and History pages here._

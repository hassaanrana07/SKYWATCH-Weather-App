import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { UnitProvider } from './context/UnitContext.jsx'
import { ProtectedLayout } from './components/ProtectedLayout.jsx'
import { DashboardPage } from './pages/DashboardPage.jsx'
import { ComparePage } from './pages/ComparePage.jsx'
import { FavoritesPage } from './pages/FavoritesPage.jsx'
import { WeatherMapsPage } from './pages/WeatherMapsPage.jsx'
import { DownloadReportsPage } from './pages/DownloadReportsPage.jsx'
import { SettingsPage } from './pages/SettingsPage.jsx'
import { AlertsPage } from './pages/AlertsPage.jsx'

export default function App() {
  return (
    <ThemeProvider>
      <UnitProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Routes>
            <Route element={<ProtectedLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="compare" element={<ComparePage />} />
              <Route path="favorites" element={<FavoritesPage />} />
              <Route path="maps" element={<WeatherMapsPage />} />
              <Route path="download-reports" element={<DownloadReportsPage />} />
              <Route path="alerts" element={<AlertsPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </UnitProvider>
    </ThemeProvider>
  )
}


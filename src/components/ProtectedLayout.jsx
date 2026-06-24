import { useState } from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import { AppSidebar } from './AppSidebar.jsx'
import { LayoutDashboard, Star, Map, AlertTriangle, Settings, Menu } from 'lucide-react'

export function ProtectedLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  const bottomLinkClass = ({ isActive }) =>
    [
      'flex flex-col items-center gap-1.5 py-1.5 px-3 text-[10px] font-bold tracking-wide transition-colors duration-200',
      isActive ? 'text-white' : 'text-[#9CA3AF]'
    ].join(' ')

  return (
    <div className="flex min-h-screen bg-[#111315] text-white antialiased">
      {/* Navigation Sidebar (Desktop & Tablet) */}
      <AppSidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header (screen size < lg) */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/5 bg-[#111315]/80 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="inline-flex rounded-xl border border-white/5 p-2 bg-white/5 text-[#EAEAEA] transition hover:bg-white/10"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-extrabold tracking-wider text-white">SKYWATCH</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 text-[10px] font-bold text-slate-950">
              SW
            </span>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="relative flex-1 overflow-x-hidden px-4 py-6 sm:px-6 lg:px-10 lg:py-8 pb-20 md:pb-8">
          <Outlet />
        </main>

        {/* Mobile Sticky Bottom Navigation (screen size < 768px) */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#111315]/95 border-t border-white/5 backdrop-blur-lg flex justify-around items-center py-2 shadow-2xl">
          <NavLink to="/" className={bottomLinkClass} end>
            <LayoutDashboard className="h-5 w-5" />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/favorites" className={bottomLinkClass}>
            <Star className="h-5 w-5" />
            <span>Favorites</span>
          </NavLink>
          <NavLink to="/maps" className={bottomLinkClass}>
            <Map className="h-5 w-5" />
            <span>Map</span>
          </NavLink>
          <NavLink to="/alerts" className={bottomLinkClass}>
            <AlertTriangle className="h-5 w-5" />
            <span>Alerts</span>
          </NavLink>
          <NavLink to="/settings" className={bottomLinkClass}>
            <Settings className="h-5 w-5" />
            <span>Settings</span>
          </NavLink>
        </nav>
      </div>
    </div>
  )
}

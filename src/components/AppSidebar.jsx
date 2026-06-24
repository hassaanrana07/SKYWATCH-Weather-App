import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Star, 
  Map, 
  AlertTriangle, 
  Settings,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

export function AppSidebar({ mobileOpen, onClose }) {
  const [isCollapsed, setIsCollapsed] = useState(false)

  const linkClass = ({ isActive }) =>
    [
      'flex items-center gap-3.5 rounded-xl px-4 h-[44px] text-sm font-semibold transition-all duration-300 relative group border border-transparent',
      isActive
        ? 'bg-white/10 text-white shadow-lg border-white/10 shadow-[0_0_15px_rgba(255,255,255,0.06)]'
        : 'text-[#9CA3AF] hover:bg-white/[0.04] hover:text-white hover:border-white/[0.04]',
      isCollapsed ? 'justify-center px-0 w-11 h-11 mx-auto' : ''
    ].join(' ')

  const links = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/favorites', label: 'Favorites', icon: Star },
    { to: '/maps', label: 'Weather Maps', icon: Map },
    { to: '/alerts', label: 'Weather Alerts', icon: AlertTriangle },
    { to: '/settings', label: 'Settings', icon: Settings },
  ]

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Aside Panel */}
      <aside
        className={[
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-white/5 bg-[#111315]/95 py-6 shadow-2xl backdrop-blur-2xl transition-all duration-300 lg:sticky lg:top-0 lg:h-screen lg:z-0 overflow-y-auto overflow-x-hidden',
          mobileOpen ? 'translate-x-0 w-[240px]' : '-translate-x-full lg:translate-x-0',
          isCollapsed ? 'lg:w-20' : 'lg:w-[240px]'
        ].join(' ')}
      >
        {/* Header Title Section */}
        <div className={`flex items-center px-5 pb-8 justify-between ${isCollapsed ? 'flex-col gap-4' : ''}`}>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-base font-bold text-slate-950 shadow-lg shadow-orange-500/20">
              SW
            </span>
            {!isCollapsed && (
              <div>
                <p className="text-base font-extrabold tracking-wider text-white">SKYWATCH</p>
                <p className="text-[11px] font-bold text-[#9CA3AF] tracking-widest uppercase mt-0.5">Intelligence</p>
              </div>
            )}
          </div>
          
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex items-center justify-center w-7 h-7 rounded-xl border border-white/5 bg-white/5 text-[#9CA3AF] hover:text-white transition"
          >
            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Links Navigation */}
        <nav className="flex flex-col gap-2 px-3 flex-1">
          {links.map((link) => (
            <NavLink 
              key={link.to} 
              to={link.to} 
              className={linkClass} 
              end={link.to === '/'}
              onClick={onClose}
            >
              <link.icon className="h-5 w-5 flex-shrink-0" />
              {!isCollapsed && <span className="font-semibold tracking-wide">{link.label}</span>}
              
              {/* Collapsed Tooltip */}
              {isCollapsed && (
                <div className="absolute left-20 scale-0 group-hover:scale-100 transition-all duration-200 bg-[#151719] border border-white/10 text-white text-xs px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-xl z-50">
                  {link.label}
                </div>
              )}
            </NavLink>
          ))}
        </nav>

      </aside>
    </>
  )
}

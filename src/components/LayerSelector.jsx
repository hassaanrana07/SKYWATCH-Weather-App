import { Layers } from 'lucide-react'

export function LayerSelector({ activeLayer, onLayerChange }) {
  const layersList = [
    { id: 'temp_new', label: 'Temperature', icon: '🌡️' },
    { id: 'precipitation_new', label: 'Rainfall', icon: '🌧️' },
    { id: 'clouds_new', label: 'Clouds', icon: '☁️' },
    { id: 'wind_new', label: 'Wind', icon: '💨' },
    { id: 'pressure_new', label: 'Pressure', icon: '📊' },
    { id: 'humidity', label: 'Humidity', icon: '💧' },
    { id: 'aqi', label: 'Air Quality', icon: '😷' },
    { id: 'snow', label: 'Snow', icon: '❄️' },
    { id: 'storm', label: 'Storm Tracking', icon: '⛈️' },
  ]

  return (
    <div className="glass-card rounded-2xl p-2.5 shadow-2xl border border-white/5 select-none w-48 text-white max-h-[300px] overflow-y-auto custom-scrollbar">
      {/* Header title */}
      <div className="flex items-center gap-1.5 px-2 py-1.5 border-b border-white/5 mb-1.5">
        <Layers className="h-3.5 w-3.5 text-orange-400" />
        <span className="text-[9px] uppercase font-bold tracking-widest text-[#9CA3AF]">Radar Layers</span>
      </div>
      
      {/* Action buttons list */}
      <div className="flex flex-col gap-0.5">
        {layersList.map((layer) => (
          <button
            key={layer.id}
            onClick={() => onLayerChange(layer.id)}
            className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left text-[11px] font-bold transition duration-200 cursor-pointer ${
              activeLayer === layer.id
                ? 'bg-white/10 text-white border border-white/10'
                : 'text-[#9CA3AF] hover:bg-white/5 hover:text-white border border-transparent'
            }`}
          >
            <span className="text-sm leading-none">{layer.icon}</span>
            <span className="truncate">{layer.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

import { Plus, Minus, Navigation } from 'lucide-react'

export function MapControls({ onZoomIn, onZoomOut, onLocate }) {
  return (
    <div className="flex flex-col gap-2 z-[500] select-none">
      <div className="flex flex-col rounded-2xl bg-black/40 border border-white/10 backdrop-blur-md overflow-hidden shadow-lg">
        <button
          onClick={onZoomIn}
          className="p-2.5 text-[#9CA3AF] hover:text-white hover:bg-white/10 transition cursor-pointer flex items-center justify-center"
          title="Zoom In"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          onClick={onZoomOut}
          className="p-2.5 text-[#9CA3AF] hover:text-white hover:bg-white/10 border-t border-white/5 transition cursor-pointer flex items-center justify-center"
          title="Zoom Out"
        >
          <Minus className="h-4 w-4" />
        </button>
      </div>

      <button
        onClick={onLocate}
        className="flex items-center justify-center p-2.5 rounded-2xl bg-black/40 border border-white/10 backdrop-blur-md text-[#9CA3AF] hover:text-white hover:bg-white/10 transition shadow-lg cursor-pointer"
        title="Return to Current Location"
      >
        <Navigation className="h-4 w-4" />
      </button>
    </div>
  )
}

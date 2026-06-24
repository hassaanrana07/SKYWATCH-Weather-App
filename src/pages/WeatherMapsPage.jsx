import { WeatherMap } from '../components/WeatherMap.jsx';

export function WeatherMapsPage() {
  return (
    <div className="-mx-4 -my-6 sm:-mx-6 lg:-mx-10 lg:-my-8 min-h-screen bg-[#111315] relative overflow-hidden flex flex-col items-center justify-start p-4 py-8 sm:p-6 lg:p-8 font-sans text-white select-none">
      
      {/* Background Glows */}
      <div className="absolute top-0 left-0 w-full h-full z-0 overflow-hidden pointer-events-none">
        <div className="bg-amber-500/10 w-96 h-96 rounded-full blur-[110px] absolute -top-12 -left-12 pointer-events-none" />
        <div className="bg-blue-500/10 w-[500px] h-[500px] rounded-full blur-[130px] absolute -bottom-24 -right-24 pointer-events-none" />
        <div className="dashboard-grain" />
      </div>

      <div className="w-full max-w-7xl relative z-10 flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white leading-tight">Radar & Weather Maps</h1>
          <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">
            Real-time environmental layers, wind vector models, precipitation radar, and storm tracking projections.
          </p>
        </div>
        
        <WeatherMap />
      </div>
    </div>
  )
}

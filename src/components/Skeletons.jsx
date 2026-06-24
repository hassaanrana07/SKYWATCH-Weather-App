export function WeatherCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200/90 bg-white/70 p-6 backdrop-blur dark:border-white/10 dark:bg-slate-900/40">
      <div className="mb-4 h-6 w-40 rounded bg-slate-200 dark:bg-slate-700/80" />
      <div className="mb-6 h-14 w-28 rounded bg-slate-200 dark:bg-slate-700/80" />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="h-4 w-full rounded bg-slate-100 dark:bg-slate-800" />
        <div className="h-4 w-full rounded bg-slate-100 dark:bg-slate-800" />
        <div className="h-4 w-full rounded bg-slate-100 dark:bg-slate-800" />
        <div className="h-4 w-full rounded bg-slate-100 dark:bg-slate-800" />
      </div>
    </div>
  )
}

export function RowSkeleton() {
  return (
    <div className="flex gap-3 overflow-hidden py-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="h-28 w-24 shrink-0 animate-pulse rounded-xl bg-slate-200/90 dark:bg-slate-800/80"
        />
      ))}
    </div>
  )
}

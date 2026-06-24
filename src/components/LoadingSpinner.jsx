export function LoadingSpinner({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-8 text-slate-600 dark:text-slate-300" role="status">
      <div
        className="h-10 w-10 rounded-full border-2 border-blue-500/40 border-t-blue-600 animate-spin-slow dark:border-blue-500/30 dark:border-t-blue-400"
        aria-hidden
      />
      <span className="text-sm">{label}</span>
    </div>
  )
}

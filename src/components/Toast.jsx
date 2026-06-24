export function Toast({ message, variant = 'success' }) {
  if (!message) return null
  const styles =
    variant === 'success'
      ? 'border-emerald-400/60 bg-emerald-50 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-100'
      : 'border-blue-400/60 bg-blue-50 text-blue-900 dark:border-blue-500/40 dark:bg-slate-900/80 dark:text-slate-100'
  return (
    <div
      role="status"
      className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl border px-4 py-3 text-sm shadow-lg backdrop-blur ${styles}`}
    >
      {message}
    </div>
  )
}

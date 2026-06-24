export function ErrorBanner({ message, onDismiss }) {
  if (!message) return null
  return (
    <div
      role="alert"
      className="animate-fade-in mb-4 flex items-start justify-between gap-3 rounded-xl border border-red-300/80 bg-red-50 px-4 py-3 text-sm text-red-800 shadow-sm backdrop-blur dark:border-red-500/40 dark:bg-red-950/50 dark:text-red-100"
    >
      <span>{message}</span>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-100 dark:text-red-200 dark:hover:bg-white/10"
        >
          Dismiss
        </button>
      ) : null}
    </div>
  )
}

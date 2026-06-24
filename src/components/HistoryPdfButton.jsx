import { useState } from 'react'
import { downloadElementAsPdf } from '../utils/pdfReport.js'
import { sanitizeFilenamePart } from '../utils/formatters.js'

export function HistoryPdfButton({ reportRef, cityLabel, dateLabel }) {
  const [busy, setBusy] = useState(false)

  const handleClick = async () => {
    if (!reportRef?.current || !cityLabel || !dateLabel) return
    setBusy(true)
    try {
      const name = sanitizeFilenamePart(cityLabel)
      await downloadElementAsPdf(reportRef.current, `SkyWatch_${name}_${dateLabel}.pdf`)
    } catch (e) {
      console.error('History PDF', e)
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handleClick}
      className="rounded-xl border border-blue-500/40 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-800 shadow-sm transition hover:border-blue-500 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-blue-500/40 dark:bg-blue-600/20 dark:text-blue-100 dark:hover:border-blue-400 dark:hover:bg-blue-600/30"
    >
      {busy ? 'Preparing PDF…' : 'Download day report (PDF)'}
    </button>
  )
}

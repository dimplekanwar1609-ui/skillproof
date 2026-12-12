import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import { useApp } from '../state/appContext'
import { cx } from '../lib/utils'

const TONE_ICON = {
  success: CheckCircle2,
  error: AlertTriangle,
  info: Info,
}

export default function Toast() {
  const { toast, dismissToast } = useApp()
  if (!toast) return null

  const Icon = TONE_ICON[toast.tone] ?? Info

  return (
    <div className={cx('toast', `toast--${toast.tone ?? 'info'}`)} role="status" aria-live="polite">
      <Icon className="toast__icon" aria-hidden="true" />
      <span className="toast__message">{toast.message}</span>
      <button type="button" className="toast__close" onClick={dismissToast} aria-label="Dismiss notification">
        <X aria-hidden="true" />
      </button>
    </div>
  )
}

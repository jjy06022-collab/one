import type { Toast as ToastData } from '../app/types'

export default function Toast({ toast }: { toast: ToastData }) {
  return (
    <div className={`toast toast-${toast.tone}`} role="status" aria-live="polite">
      {toast.message}
    </div>
  )
}

import { useState } from 'react'
import Icon from '../ui/Icon'
import { systemApi } from '../../services/api'

export default function SystemShutdownModal({ open, onClose }) {
  const [shuttingDown, setShuttingDown] = useState(false)

  if (!open) {
    return null
  }

  const handleYes = async () => {
    setShuttingDown(true)
    await Promise.allSettled([
      systemApi.shutdown(),
      import.meta.env.DEV
        ? fetch('/__dev/shutdown', { method: 'POST' })
        : Promise.resolve(),
    ])
    // TODO: production frontend shutdown when deployed behind a static host
    window.location.reload()
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-margin bg-[#121c2c]/50 shutdown-modal-backdrop animate-fade-in"
    >
      <div
        className="relative w-full max-w-xl overflow-hidden rounded-xl border border-error/15 shutdown-modal-card animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 bg-gradient-to-r from-error/40 via-error to-error/40" />

        <div className="px-10 pt-12 pb-10 text-center">
          <div className="relative mx-auto mb-8 w-fit">
            <div className="shutdown-modal-icon flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-error-container to-[#ffd5cf]">
              <Icon name="error" filled className="text-error text-[56px]" />
            </div>
          </div>

          <div className="mb-10 space-y-3">
            <h3 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
              Erdhen Tatimet?
            </h3>
            <p className="font-body-lg text-body-lg text-on-surface-variant/80">
              Mbyllje Sistemi?
            </p>
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={onClose}
              disabled={shuttingDown}
              className="flex-1 rounded-lg border border-outline-variant bg-surface-container-low px-8 py-4 font-body-lg text-body-lg text-on-surface transition-all hover:border-outline hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-50"
            >
              Jo
            </button>
            <button
              type="button"
              onClick={handleYes}
              disabled={shuttingDown}
              className="flex-1 rounded-lg bg-error px-8 py-4 font-body-lg text-body-lg text-on-error shadow-[0_4px_14px_rgba(186,26,26,0.35)] transition-all hover:bg-[#9f1515] hover:shadow-[0_6px_18px_rgba(186,26,26,0.45)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {shuttingDown ? '...' : 'Po'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

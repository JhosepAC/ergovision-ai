import { X } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import type { SessionSummary } from '@/types/posture'
import { formatDuration, POSTURE_STATUS_META } from '@/utils/format'

interface SessionSummaryModalProps {
  summary: SessionSummary
  onClose: () => void
  onViewHistory: () => void
}

export function SessionSummaryModal({
  summary,
  onClose,
  onViewHistory,
}: SessionSummaryModalProps) {
  const predominantMeta = POSTURE_STATUS_META[summary.predominantStatus]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-summary-title"
    >
      <div className="w-full max-w-lg rounded-[6px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="session-summary-title"
              className="text-[16px] font-semibold text-[var(--text)]"
            >
              Resumen de sesión
            </h2>
            <p className="mt-0.5 text-xs text-[var(--muted)]">
              Estadísticas guardadas localmente en LocalStorage
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[6px] p-1 text-[var(--muted)] hover:bg-[var(--raised)] hover:text-[var(--text)] cursor-pointer"
            aria-label="Cerrar resumen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 divide-y divide-x divide-[var(--border)] rounded-[6px] border border-[var(--border)]">
          <div className="p-4">
            <p className="text-xs text-[var(--muted)]">Duración</p>
            <p className="mt-1 font-mono-num text-[20px] font-medium text-[var(--text)]">
              {formatDuration(summary.durationSeconds)}
            </p>
          </div>

          <div className="p-4">
            <p className="text-xs text-[var(--muted)]">Tiempo estable</p>
            <p className="mt-1 font-mono-num text-[20px] font-medium text-[var(--text)]">
              {summary.goodPercentage}%
            </p>
          </div>

          <div className="p-4">
            <p className="text-xs text-[var(--muted)]">Advertencias</p>
            <p className="mt-1 font-mono-num text-[20px] font-medium text-[var(--text)]">
              {summary.warningCount}
            </p>
          </div>

          <div className="p-4">
            <p className="text-xs text-[var(--muted)]">Estado predominante</p>
            <div className="mt-1.5">
              <Badge variant={predominantMeta.badgeVariant}>
                {predominantMeta.label}
              </Badge>
            </div>
          </div>
        </div>

        {summary.topRecommendations.length > 0 && (
          <div className="mt-4">
            <h3 className="text-xs font-medium text-[var(--muted)]">
              Recomendaciones principales
            </h3>
            <ul className="mt-2 divide-y divide-[var(--rule)] rounded-[6px] border border-[var(--border)]">
              {summary.topRecommendations.map((msg) => (
                <li key={msg} className="px-3.5 py-2.5 text-xs text-[var(--text)]">
                  {msg}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2">
          <Button variant="outline" onClick={onViewHistory}>
            Ver historial
          </Button>
          <Button onClick={onClose}>Continuar</Button>
        </div>
      </div>
    </div>
  )
}

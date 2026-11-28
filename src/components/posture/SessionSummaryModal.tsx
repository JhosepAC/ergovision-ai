import { CheckCircle2, Clock, AlertTriangle, ShieldCheck, X } from 'lucide-react'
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-summary-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#10B981]/15 text-[#10B981]">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="session-summary-title"
                className="text-base font-semibold text-[var(--text-primary)]"
              >
                Resumen de sesión finalizado
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Estadísticas guardadas localmente en tu navegador
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)]"
            aria-label="Cerrar resumen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 p-3">
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <Clock className="h-3.5 w-3.5 text-[#22D3EE]" />
              Duración
            </div>
            <p className="mt-1 text-lg font-semibold tabular-nums text-[var(--text-primary)]">
              {formatDuration(summary.durationSeconds)}
            </p>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 p-3">
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
              Tiempo estable
            </div>
            <p className="mt-1 text-lg font-semibold tabular-nums text-[var(--text-primary)]">
              {summary.goodPercentage}%
            </p>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 p-3">
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <AlertTriangle className="h-3.5 w-3.5 text-[#F59E0B]" />
              Advertencias
            </div>
            <p className="mt-1 text-lg font-semibold tabular-nums text-[var(--text-primary)]">
              {summary.warningCount}
            </p>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 p-3">
            <div className="text-xs text-[var(--text-secondary)]">
              Estado predominante
            </div>
            <div className="mt-1.5">
              <Badge variant={predominantMeta.badgeVariant}>
                {predominantMeta.label}
              </Badge>
            </div>
          </div>
        </div>

        {summary.topRecommendations.length > 0 && (
          <div className="mt-4">
            <h3 className="text-xs font-medium text-[var(--text-secondary)]">
              Recomendaciones principales
            </h3>
            <ul className="mt-2 space-y-1.5">
              {summary.topRecommendations.map((msg) => (
                <li
                  key={msg}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 px-3 py-2 text-xs text-[var(--text-primary)]"
                >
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

import { Calendar, Clock, Play, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card'
import type { SessionSummary } from '@/types/posture'
import { formatDuration, POSTURE_STATUS_META } from '@/utils/format'

interface HistoryProps {
  sessions: SessionSummary[]
  onDeleteSession: (id: string) => void
  onClearHistory: () => void
  onStartAnalysis: () => void
}

export function History({
  sessions,
  onDeleteSession,
  onClearHistory,
  onStartAnalysis,
}: HistoryProps) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Historial de sesiones locales
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Solo se almacenan estadísticas resumidas en LocalStorage. Nunca se guardan videos ni imágenes.
          </p>
        </div>
        {sessions.length > 0 && (
          <Button variant="danger" size="sm" onClick={onClearHistory}>
            <Trash2 className="h-3.5 w-3.5" />
            Limpiar todo el historial
          </Button>
        )}
      </div>

      {sessions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#6366F1]/15 text-[#818CF8]">
              <Clock className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-[var(--text-primary)]">
              No hay sesiones registradas
            </h3>
            <p className="mt-1 max-w-sm text-xs text-[var(--text-secondary)]">
              Completa tu primera sesión de análisis postural para consultar su duración, porcentaje saludable y advertencias.
            </p>
            <Button onClick={onStartAnalysis} className="mt-5" size="sm">
              <Play className="h-3.5 w-3.5" />
              Ir a análisis en vivo
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {sessions.map((session) => {
            const meta = POSTURE_STATUS_META[session.predominantStatus]
            return (
              <Card key={session.id}>
                <CardHeader className="flex-row items-start justify-between gap-3 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-[#22D3EE]" />
                      <CardTitle>
                        {new Date(session.startedAt).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </CardTitle>
                      <span className="text-xs text-[var(--text-secondary)]">
                        {new Date(session.startedAt).toLocaleTimeString('es-ES', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <CardDescription className="mt-1">
                      Duración: {formatDuration(session.durationSeconds)}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={meta.badgeVariant}>{meta.label}</Badge>
                    <button
                      type="button"
                      onClick={() => onDeleteSession(session.id)}
                      className="rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-[#EF4444]/15 hover:text-[#EF4444] cursor-pointer"
                      aria-label="Eliminar sesión"
                      title="Eliminar sesión"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/50 p-2.5">
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        Postura adecuada
                      </p>
                      <p className="mt-0.5 text-sm font-semibold tabular-nums text-[#10B981]">
                        {session.goodPercentage}%
                      </p>
                    </div>
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/50 p-2.5">
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        Estabilidad media
                      </p>
                      <p className="mt-0.5 text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                        {session.avgStabilityScore}/100
                      </p>
                    </div>
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/50 p-2.5">
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        Advertencias
                      </p>
                      <p className="mt-0.5 text-sm font-semibold tabular-nums text-[#F59E0B]">
                        {session.warningCount}
                      </p>
                    </div>
                  </div>

                  {session.topRecommendations.length > 0 && (
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                      {session.topRecommendations[0]}
                    </p>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

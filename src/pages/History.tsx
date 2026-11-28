import { Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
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
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-[var(--text)] leading-tight">
            Historial
          </h1>
          <p className="mt-1 text-[14px] text-[var(--muted)]">
            {sessions.length === 0
              ? 'No hay sesiones guardadas en LocalStorage.'
              : `${sessions.length} sesión(es) resumida(s) almacenadas localmente sin video ni imágenes.`}
          </p>
        </div>

        {sessions.length > 0 && (
          <Button variant="danger" size="sm" onClick={onClearHistory}>
            <Trash2 className="h-3.5 w-3.5" />
            Limpiar historial
          </Button>
        )}
      </div>

      {sessions.length === 0 ? (
        <Card className="p-8 text-center">
          {/* Timeline SVG illustration */}
          <div className="flex justify-center mb-5">
            <svg
              width="120"
              height="48"
              viewBox="0 0 120 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              {/* Connecting line */}
              <line
                x1="20"
                y1="24"
                x2="100"
                y2="24"
                stroke="var(--border)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              {/* Point 1 */}
              <circle cx="20" cy="24" r="5" fill="var(--border)" />
              {/* Point 2 (accent, center) */}
              <circle cx="60" cy="24" r="5" fill="var(--accent)" />
              {/* Point 3 */}
              <circle cx="100" cy="24" r="5" fill="var(--border)" />
              {/* Tick stems */}
              <line x1="20" y1="30" x2="20" y2="38" stroke="var(--border)" strokeWidth="1" strokeLinecap="round" />
              <line x1="60" y1="30" x2="60" y2="38" stroke="var(--border)" strokeWidth="1" strokeLinecap="round" />
              <line x1="100" y1="30" x2="100" y2="38" stroke="var(--border)" strokeWidth="1" strokeLinecap="round" />
            </svg>
          </div>
          <p className="text-[14px] font-medium text-[var(--text)]">
            Sin sesiones registradas todavía
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Al finalizar un monitoreo, su duración, estabilidad media y advertencias se guardarán aquí.
          </p>
          <Button onClick={onStartAnalysis} className="mt-4" size="sm">
            Ir al análisis en vivo
          </Button>
        </Card>
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="h-[38px] border-b border-[var(--border)] text-xs font-normal text-[var(--muted)]">
                  <th className="px-5 font-normal">Fecha y hora</th>
                  <th className="px-4 font-normal">Estado</th>
                  <th className="px-4 text-right font-normal">Duración</th>
                  <th className="px-4 text-right font-normal">Adecuada</th>
                  <th className="px-4 text-right font-normal">Estabilidad</th>
                  <th className="px-4 text-right font-normal">Advertencias</th>
                  <th className="px-5 text-right font-normal">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--rule)] text-[13px]">
                {sessions.map((session) => {
                  const meta = POSTURE_STATUS_META[session.predominantStatus]
                  return (
                    <tr key={session.id} className="h-[46px]">
                      <td className="px-5 text-[var(--text)] whitespace-nowrap">
                        {new Date(session.startedAt).toLocaleDateString(
                          'es-ES',
                          {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          }
                        )}{' '}
                        <span className="text-xs text-[var(--muted)]">
                          {new Date(session.startedAt).toLocaleTimeString(
                            'es-ES',
                            {
                              hour: '2-digit',
                              minute: '2-digit',
                            }
                          )}
                        </span>
                      </td>
                      <td className="px-4">
                        <Badge variant={meta.badgeVariant}>{meta.label}</Badge>
                      </td>
                      <td className="px-4 text-right font-mono-num text-[var(--text)]">
                        {formatDuration(session.durationSeconds)}
                      </td>
                      <td className="px-4 text-right font-mono-num text-[var(--text)]">
                        {session.goodPercentage}%
                      </td>
                      <td className="px-4 text-right font-mono-num text-[var(--text)]">
                        {session.avgStabilityScore}
                        <span className="text-[var(--muted)]">/100</span>
                      </td>
                      <td className="px-4 text-right font-mono-num text-[var(--text)]">
                        {session.warningCount}
                      </td>
                      <td className="px-5 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteSession(session.id)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] text-[var(--muted)] hover:bg-[var(--pill-negative-bg)] hover:text-[var(--pill-negative-ink)] cursor-pointer"
                          aria-label="Eliminar sesión"
                          title="Eliminar sesión"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}

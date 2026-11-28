import { MonitoringTimeChart } from '@/components/charts/MonitoringTimeChart'
import { PostureDistributionChart } from '@/components/charts/PostureDistributionChart'
import { PostureEvolutionChart } from '@/components/charts/PostureEvolutionChart'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card'
import type {
  CameraStatus,
  PostureStatus,
  Recommendation,
  SessionSummary,
  SessionTimelinePoint,
} from '@/types/posture'
import { formatDuration, POSTURE_STATUS_META } from '@/utils/format'

interface DashboardProps {
  cameraStatus: CameraStatus
  currentPosture: PostureStatus
  monitoringSeconds: number
  goodSeconds: number
  warningSeconds: number
  poorSeconds: number
  warningCount: number
  timeline: SessionTimelinePoint[]
  recommendations: Recommendation[]
  sessions: SessionSummary[]
  onStartAnalysis: () => void
  onViewHistory: () => void
}

export function Dashboard({
  cameraStatus,
  currentPosture,
  monitoringSeconds,
  goodSeconds,
  warningSeconds,
  poorSeconds,
  warningCount,
  timeline,
  recommendations,
  sessions,
  onStartAnalysis,
  onViewHistory,
}: DashboardProps) {
  const latestSession = sessions[0]
  const hasLiveData = monitoringSeconds > 0
  const displaySeconds = hasLiveData
    ? monitoringSeconds
    : latestSession?.durationSeconds ?? 0
  const displayGood = hasLiveData
    ? goodSeconds
    : latestSession?.goodSeconds ?? 0
  const displayWarning = hasLiveData
    ? warningSeconds
    : latestSession?.warningSeconds ?? 0
  const displayPoor = hasLiveData
    ? poorSeconds
    : latestSession?.poorSeconds ?? 0
  const displayWarningsCount = hasLiveData
    ? warningCount
    : latestSession?.warningCount ?? 0
  const displayTimeline = hasLiveData
    ? timeline
    : latestSession?.timeline ?? []

  const totalClassified = displayGood + displayWarning + displayPoor
  const goodPercentage =
    totalClassified > 0 ? Math.round((displayGood / totalClassified) * 100) : null

  const postureMeta = POSTURE_STATUS_META[currentPosture]
  const isCameraOn = cameraStatus === 'active' || cameraStatus === 'paused'

  const findingText = hasLiveData
    ? `Sesión activa · ${formatDuration(monitoringSeconds)} de monitoreo local.`
    : latestSession
      ? `Última sesión: ${latestSession.goodPercentage}% en postura adecuada durante ${formatDuration(latestSession.durationSeconds)}.`
      : 'Sin sesiones activas. Inicia el análisis para calibrar tu postura base.'

  return (
    <div className="space-y-6">
      {/* Title row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-[var(--text)] leading-tight">
            Dashboard
          </h1>
          <p className="mt-1 text-[14px] text-[var(--muted)]">{findingText}</p>
        </div>
        <Button onClick={onStartAnalysis} className="shrink-0">
          {isCameraOn ? 'Ver análisis en vivo' : 'Iniciar análisis'}
        </Button>
      </div>

      {/* 1fr + 384px rail */}
      <div className="grid gap-6 xl:grid-cols-[1fr_384px] xl:items-start">
        <div className="space-y-6 min-w-0">
          {/* Unified divided KPI strip */}
          <Card className="p-0 overflow-hidden">
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)]">
              <div className="p-5">
                <p className="text-xs text-[var(--muted)]">Postura adecuada</p>
                <p className="mt-1.5 font-mono-num text-[30px] font-semibold leading-none text-[var(--text)]">
                  {goodPercentage !== null ? `${goodPercentage}%` : '—'}
                </p>
                {goodPercentage !== null && (
                  <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[var(--raised)]">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${goodPercentage}%`, backgroundColor: 'var(--accent)' }}
                    />
                  </div>
                )}
                <p className="mt-2 text-xs text-[var(--muted)]">
                  {hasLiveData ? 'Sesión actual' : 'Última sesión'}
                </p>
              </div>

              <div className="p-5">
                <p className="text-xs text-[var(--muted)]">Tiempo monitoreado</p>
                <p className="mt-1.5 font-mono-num text-[22px] font-medium leading-none text-[var(--text)]">
                  {formatDuration(displaySeconds)}
                </p>
                <p className="mt-2 text-xs text-[var(--muted)]">mm:ss</p>
              </div>

              <div className="p-5">
                <p className="text-xs text-[var(--muted)]">Advertencias</p>
                <p className="mt-1.5 font-mono-num text-[22px] font-medium leading-none text-[var(--text)]">
                  {displayWarningsCount}
                </p>
                <p className="mt-2 text-xs text-[var(--muted)]">
                  Desviaciones
                </p>
              </div>

              <div className="p-5">
                <p className="text-xs text-[var(--muted)]">Estado actual</p>
                <div className="mt-2">
                  <Badge variant={postureMeta.badgeVariant}>
                    {postureMeta.label}
                  </Badge>
                </div>
                <p className="mt-2 text-xs text-[var(--muted)]">
                  {cameraStatus === 'active'
                    ? 'Cámara activa'
                    : cameraStatus === 'paused'
                      ? 'En pausa'
                      : 'Cámara inactiva'}
                </p>
                <p className="mt-1 text-[11px] font-medium text-[var(--text)]">
                  {postureMeta.label}
                </p>
              </div>
            </div>
          </Card>

          {/* Main chart: largest block on screen */}
          <Card>
            <CardHeader>
              <CardTitle>Evolución postural</CardTitle>
              <CardDescription>
                Índice de estabilidad ergonómica (0–100) durante la sesión
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PostureEvolutionChart data={displayTimeline} />
            </CardContent>
          </Card>

          {/* Balanced second row */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Distribución por estado</CardTitle>
                <CardDescription>
                  Tiempo acumulado por clasificación
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PostureDistributionChart
                  goodSeconds={displayGood}
                  warningSeconds={displayWarning}
                  poorSeconds={displayPoor}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Duración de sesiones</CardTitle>
                <CardDescription>
                  Últimas sesiones guardadas (minutos)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <MonitoringTimeChart sessions={sessions} />
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Right rail: Recent sessions + latest recommendations */}
        <div className="space-y-6">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-[var(--text)]">
                Sesiones recientes
              </h2>
              {sessions.length > 0 && (
                <button
                  type="button"
                  onClick={onViewHistory}
                  className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
                >
                  Ver todas ({sessions.length})
                </button>
              )}
            </div>
            <Card className="p-0 overflow-hidden">
              {sessions.length === 0 ? (
                <div className="divide-y divide-[var(--rule)]">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="flex h-[45px] items-center justify-between px-4"
                    >
                      <div
                        className="h-2.5 rounded-full bg-[var(--raised)]"
                        style={{ width: `${[88, 72, 96][i]}px`, opacity: 1 - i * 0.2 }}
                      />
                      <div
                        className="h-2.5 rounded-full bg-[var(--raised)]"
                        style={{ width: `${[52, 60, 44][i]}px`, opacity: 1 - i * 0.2 }}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="divide-y divide-[var(--rule)]">
                  {sessions.slice(0, 4).map((s) => (
                    <div
                      key={s.id}
                      className="flex h-[45px] items-center justify-between px-4 text-xs"
                    >
                      <span className="text-[var(--text)]">
                        {new Date(s.startedAt).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: 'short',
                        })}{' '}
                        <span className="text-[var(--muted)]">
                          {new Date(s.startedAt).toLocaleTimeString('es-ES', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </span>
                      <span className="font-mono-num text-[var(--text)]">
                        {s.goodPercentage}%{' '}
                        <span className="text-[var(--muted)]">
                          · {formatDuration(s.durationSeconds)}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <div>
            <h2 className="mb-2 text-[16px] font-semibold text-[var(--text)]">
              Últimas recomendaciones
            </h2>
            <Card className="p-0 overflow-hidden">
              {recommendations.length === 0 ? (
                <div className="p-5 space-y-3">
                  <p className="text-xs font-medium text-[var(--text)]">Buenas prácticas ergonómicas</p>
                  <ul className="space-y-2 text-xs text-[var(--muted)]">
                    <li>· Mantén los codos a 90° y los hombros relajados al escribir.</li>
                    <li>· Coloca la parte superior del monitor a la altura de los ojos.</li>
                    <li>· Haz una pausa activa de 1 minuto cada 30 minutos de trabajo.</li>
                  </ul>
                </div>
              ) : (
                <div className="divide-y divide-[var(--rule)]">
                  {recommendations.slice(0, 4).map((rec) => {
                    const meta = POSTURE_STATUS_META[rec.status]
                    return (
                      <div key={rec.id} className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-xs font-medium text-[var(--text)]">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: meta.color }}
                            />
                            {rec.title}
                          </span>
                          <span className="font-mono-num text-[11px] text-[var(--muted)]">
                            {new Date(rec.timestamp).toLocaleTimeString('es-ES', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                          {rec.message}
                        </p>
                      </div>
                    )
                  })}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

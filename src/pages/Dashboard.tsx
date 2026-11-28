import {
  Activity,
  AlertTriangle,
  Camera,
  Clock,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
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
import { formatDuration, getGreeting, POSTURE_STATUS_META } from '@/utils/format'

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
    totalClassified > 0 ? Math.round((displayGood / totalClassified) * 100) : 0

  const postureMeta = POSTURE_STATUS_META[currentPosture]
  const isCameraOn = cameraStatus === 'active' || cameraStatus === 'paused'

  return (
    <div className="space-y-6">
      {/* Greeting & primary action */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            {getGreeting()}, listo para cuidar tu postura
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {hasLiveData
              ? 'Sesión en curso. Tu análisis postural se ejecuta localmente en tiempo real.'
              : latestSession
                ? 'Mostrando métricas de tu última sesión registrada. Inicia un nuevo análisis cuando quieras.'
                : 'Activa tu cámara para calibrar tu postura base y comenzar el monitoreo ergonómico.'}
          </p>
        </div>
        <Button size="lg" onClick={onStartAnalysis} className="shrink-0">
          <Play className="h-4 w-4" />
          {isCameraOn ? 'Ir al análisis en vivo' : 'Iniciar análisis'}
        </Button>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Card>
          <CardHeader className="flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-[var(--text-secondary)]">
              Estado de cámara
            </CardTitle>
            <Camera className="h-4 w-4 text-[#22D3EE]" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Badge
                variant={
                  cameraStatus === 'active'
                    ? 'success'
                    : cameraStatus === 'paused'
                      ? 'warning'
                      : cameraStatus === 'error'
                        ? 'danger'
                        : 'muted'
                }
              >
                {cameraStatus === 'active'
                  ? 'Activa'
                  : cameraStatus === 'paused'
                    ? 'Pausada'
                    : cameraStatus === 'error'
                      ? 'Error'
                      : 'Inactiva'}
              </Badge>
            </div>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              {isCameraOn ? 'Procesamiento local activo' : 'Esperando inicio manual'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-[var(--text-secondary)]">
              Estado postural
            </CardTitle>
            <Activity className="h-4 w-4 text-[#6366F1]" />
          </CardHeader>
          <CardContent>
            <Badge variant={postureMeta.badgeVariant}>{postureMeta.label}</Badge>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              {currentPosture === 'UNKNOWN'
                ? 'Inicia el análisis para detectar'
                : 'Clasificación en tiempo real'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-[var(--text-secondary)]">
              Tiempo de monitoreo
            </CardTitle>
            <Clock className="h-4 w-4 text-[#22D3EE]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {formatDuration(displaySeconds)}
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {hasLiveData ? 'Sesión actual' : 'Última sesión'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-[var(--text-secondary)]">
              Postura adecuada
            </CardTitle>
            <ShieldCheck className="h-4 w-4 text-[#10B981]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {totalClassified > 0 ? `${goodPercentage}%` : '—'}
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Tiempo dentro del rango neutral
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-[var(--text-secondary)]">
              Advertencias
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {displayWarningsCount}
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Desviaciones detectadas
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Evolución postural de la sesión</CardTitle>
            <CardDescription>
              Índice de estabilidad ergonómica (0–100) a lo largo del tiempo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PostureEvolutionChart data={displayTimeline} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Distribución postural</CardTitle>
            <CardDescription>
              Proporción de tiempo por estado detectado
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
      </div>

      {/* Monitoring time + latest recommendations */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Tiempo de monitoreo reciente</CardTitle>
            <CardDescription>
              Duración en minutos de tus últimas sesiones guardadas localmente
            </CardDescription>
          </CardHeader>
          <CardContent>
            <MonitoringTimeChart sessions={sessions} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Últimas recomendaciones</CardTitle>
              <CardDescription>
                Sugerencias ergonómicas no médicas
              </CardDescription>
            </div>
            <Sparkles className="h-4 w-4 text-[#6366F1]" />
          </CardHeader>
          <CardContent>
            {recommendations.length === 0 ? (
              <div className="flex h-44 flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border-subtle)] px-4 text-center">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Sin recomendaciones recientes
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Las recomendaciones aparecerán aquí cuando inicies el monitoreo.
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {recommendations.slice(0, 4).map((rec) => {
                  const meta = POSTURE_STATUS_META[rec.status]
                  return (
                    <li
                      key={rec.id}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/50 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={meta.badgeVariant}>{meta.label}</Badge>
                        <span className="text-[11px] tabular-nums text-[var(--text-secondary)]">
                          {new Date(rec.timestamp).toLocaleTimeString('es-ES', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-primary)]">
                        {rec.message}
                      </p>
                    </li>
                  )
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

import type { RefObject } from 'react'
import {
  Activity,
  Camera,
  Compass,
  Pause,
  Play,
  SlidersHorizontal,
  Square,
  Sparkles,
} from 'lucide-react'
import { WebcamFeed } from '@/components/camera/WebcamFeed'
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
import type { CameraDeviceInfo } from '@/services/camera/CameraService'
import type {
  CameraStatus,
  PostureAnalysisResult,
  Recommendation,
  SessionTimelinePoint,
} from '@/types/posture'
import { formatDuration, POSTURE_STATUS_META } from '@/utils/format'

interface AnalysisProps {
  videoRef: RefObject<HTMLVideoElement | null>
  canvasRef: RefObject<HTMLCanvasElement | null>
  cameraStatus: CameraStatus
  cameraError: string | null
  devices: CameraDeviceInfo[]
  selectedDeviceId: string
  isModelReady: boolean
  modelError: string | null
  analysis: PostureAnalysisResult
  isCalibrated: boolean
  calibrationNotice: string | null
  monitoringSeconds: number
  timeline: SessionTimelinePoint[]
  recommendations: Recommendation[]
  onStartCamera: () => void
  onPauseCamera: () => void
  onResumeCamera: () => void
  onFinishSession: () => void
  onSelectDevice: (deviceId: string) => void
  onCalibrate: () => void
}

export function Analysis({
  videoRef,
  canvasRef,
  cameraStatus,
  cameraError,
  devices,
  selectedDeviceId,
  isModelReady,
  modelError,
  analysis,
  isCalibrated,
  calibrationNotice,
  monitoringSeconds,
  timeline,
  recommendations,
  onStartCamera,
  onPauseCamera,
  onResumeCamera,
  onFinishSession,
  onSelectDevice,
  onCalibrate,
}: AnalysisProps) {
  const isStreaming = cameraStatus === 'active' || cameraStatus === 'paused'
  const postureMeta = POSTURE_STATUS_META[analysis.status]
  const latestRecommendation = recommendations[0]

  return (
    <div className="space-y-5">
      {/* Top toolbar: camera selector + calibration */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
            <Camera className="h-4 w-4 text-[#22D3EE]" />
            <span>Cámara:</span>
          </div>
          <select
            value={selectedDeviceId}
            onChange={(e) => onSelectDevice(e.target.value)}
            aria-label="Seleccionar cámara"
            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
          >
            {devices.length === 0 ? (
              <option value="">Cámara predeterminada</option>
            ) : (
              devices.map((d) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label}
                </option>
              ))
            )}
          </select>
          <Badge variant={isCalibrated ? 'success' : 'muted'}>
            <Compass className="h-3 w-3" />
            {isCalibrated ? 'Calibración activa' : 'Sin calibrar'}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          {calibrationNotice && (
            <span className="text-xs text-[#22D3EE]">{calibrationNotice}</span>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={onCalibrate}
            disabled={cameraStatus !== 'active' || !isModelReady}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Calibrar postura
          </Button>
        </div>
      </div>

      {modelError && (
        <div className="rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/10 px-4 py-3 text-xs text-[#EF4444]">
          {modelError}
        </div>
      )}

      {/* Main layout: Video panel + Telemetry side panel */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <WebcamFeed
            videoRef={videoRef}
            canvasRef={canvasRef}
            cameraStatus={cameraStatus}
            error={cameraError}
            onStartCamera={onStartCamera}
            detectionReady={isModelReady}
          />

          {/* Bottom session control bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
            <div className="flex items-center gap-4">
              <div>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Tiempo de sesión
                </p>
                <p className="text-lg font-semibold tabular-nums text-[var(--text-primary)]">
                  {formatDuration(monitoringSeconds)}
                </p>
              </div>
              <div className="h-8 w-px bg-[var(--border-subtle)]" />
              <div>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Estado postural
                </p>
                <Badge variant={postureMeta.badgeVariant} className="mt-0.5">
                  {postureMeta.label}
                </Badge>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {!isStreaming ? (
                <Button onClick={onStartCamera}>
                  <Play className="h-4 w-4" />
                  Iniciar sesión
                </Button>
              ) : (
                <>
                  {cameraStatus === 'active' ? (
                    <Button variant="secondary" onClick={onPauseCamera}>
                      <Pause className="h-4 w-4" />
                      Pausar
                    </Button>
                  ) : (
                    <Button variant="secondary" onClick={onResumeCamera}>
                      <Play className="h-4 w-4" />
                      Reanudar
                    </Button>
                  )}
                  <Button variant="danger" onClick={onFinishSession}>
                    <Square className="h-4 w-4" />
                    Finalizar
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Side panel: Live indicators + current recommendation */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle>Indicadores en tiempo real</CardTitle>
                <Activity className="h-4 w-4 text-[#22D3EE]" />
              </div>
              <CardDescription>
                Estimación geométrica 2D sobre landmarks locales
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">
                    Estabilidad general
                  </span>
                  <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                    {analysis.metrics.stabilityScore}/100
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${analysis.metrics.stabilityScore}%`,
                      backgroundColor: postureMeta.color,
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/50 p-3">
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Inclinación cabeza
                  </p>
                  <p className="mt-1 text-lg font-semibold tabular-nums text-[var(--text-primary)]">
                    {analysis.metrics.headTiltDeg.toFixed(1)}°
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/50 p-3">
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Simetría hombros
                  </p>
                  <p className="mt-1 text-lg font-semibold tabular-nums text-[var(--text-primary)]">
                    {analysis.metrics.shoulderSymmetry}%
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 px-3 py-2 text-xs text-[var(--text-secondary)]">
                Motivo actual:{' '}
                <span className="font-medium text-[var(--text-primary)]">
                  {analysis.reason}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle>Recomendación actual</CardTitle>
                <Sparkles className="h-4 w-4 text-[#6366F1]" />
              </div>
            </CardHeader>
            <CardContent>
              {latestRecommendation ? (
                <div className="space-y-2">
                  <Badge
                    variant={
                      POSTURE_STATUS_META[latestRecommendation.status]
                        .badgeVariant
                    }
                  >
                    {latestRecommendation.title}
                  </Badge>
                  <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                    {latestRecommendation.message}
                  </p>
                </div>
              ) : (
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  Adopta una postura cómoda frente a la cámara y pulsa
                  &ldquo;Calibrar postura&rdquo; para establecer tu referencia.
                </p>
              )}
              <p className="mt-3 border-t border-[var(--border-subtle)] pt-2.5 text-[11px] text-[var(--text-secondary)]">
                Orientación ergonómica preventiva. No sustituye valoración médica.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Live session evolution chart */}
      <Card>
        <CardHeader>
          <CardTitle>Evolución en vivo de la sesión</CardTitle>
          <CardDescription>
            Seguimiento continuo de estabilidad postural cada 5 segundos
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PostureEvolutionChart data={timeline} />
        </CardContent>
      </Card>
    </div>
  )
}

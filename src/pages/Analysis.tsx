import type { RefObject } from 'react'
import { Pause, Play, SlidersHorizontal, Square } from 'lucide-react'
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
    <div className="space-y-6">
      {/* Title row + camera/calibration controls */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-[var(--text)] leading-tight">
            Análisis en vivo
          </h1>
          <p className="mt-1 text-[14px] text-[var(--muted)]">
            {isCalibrated
              ? 'Calibración activa · Comparando contra tu postura de referencia.'
              : 'Adopta una posición cómoda y pulsa calibrar para fijar tu referencia.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {calibrationNotice && (
            <span className="text-xs text-[var(--accent)]">
              {calibrationNotice}
            </span>
          )}
          <select
            value={selectedDeviceId}
            onChange={(e) => onSelectDevice(e.target.value)}
            aria-label="Seleccionar cámara"
            className="h-[34px] rounded-[6px] border border-[var(--control)] bg-[var(--surface)] px-3 text-xs text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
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

          <Button
            variant="secondary"
            onClick={onCalibrate}
            disabled={cameraStatus !== 'active' || !isModelReady}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Calibrar postura
          </Button>
        </div>
      </div>

      {modelError && (
        <div className="rounded-[6px] border border-[var(--negative)]/40 bg-[var(--pill-negative-bg)] px-4 py-2.5 text-xs text-[var(--pill-negative-ink)]">
          {modelError}
        </div>
      )}

      {/* 1fr + 384px rail */}
      <div className="grid gap-6 xl:grid-cols-[1fr_384px] xl:items-start">
        <div className="space-y-4 min-w-0">
          <WebcamFeed
            videoRef={videoRef}
            canvasRef={canvasRef}
            cameraStatus={cameraStatus}
            error={cameraError}
            onStartCamera={onStartCamera}
            detectionReady={isModelReady}
          />

          {/* Session control bar */}
          <Card className="p-0 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5">
              <div className="flex items-center gap-6">
                <div>
                  <p className="text-[11px] text-[var(--muted)]">
                    Tiempo de sesión
                  </p>
                  <p className="font-mono-num text-[20px] font-medium text-[var(--text)]">
                    {formatDuration(monitoringSeconds)}
                  </p>
                </div>
                <div className="h-8 w-px bg-[var(--border)]" />
                <div>
                  <p className="text-[11px] text-[var(--muted)]">
                    Estado postural
                  </p>
                  <div className="mt-1">
                    <Badge variant={postureMeta.badgeVariant}>
                      {postureMeta.label}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!isStreaming ? (
                  <Button onClick={onStartCamera}>
                    <Play className="h-3.5 w-3.5" />
                    Iniciar sesión
                  </Button>
                ) : (
                  <>
                    {cameraStatus === 'active' ? (
                      <Button variant="secondary" onClick={onPauseCamera}>
                        <Pause className="h-3.5 w-3.5" />
                        Pausar
                      </Button>
                    ) : (
                      <Button variant="secondary" onClick={onResumeCamera}>
                        <Play className="h-3.5 w-3.5" />
                        Reanudar
                      </Button>
                    )}
                    <Button variant="danger" onClick={onFinishSession}>
                      <Square className="h-3.5 w-3.5" />
                      Finalizar
                    </Button>
                  </>
                )}
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Evolución en vivo</CardTitle>
              <CardDescription>
                Estabilidad postural muestreada cada 5 segundos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PostureEvolutionChart data={timeline} />
            </CardContent>
          </Card>
        </div>

        {/* Right telemetry rail */}
        <div className="space-y-6">
          <div>
            <h2 className="mb-2 text-[16px] font-semibold text-[var(--text)]">
              Telemetría postural
            </h2>
            <Card className="p-0 overflow-hidden">
              <div className="p-5">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-[var(--muted)]">
                    Estabilidad general
                  </span>
                  <span className="font-mono-num text-[24px] font-semibold text-[var(--text)]">
                    {analysis.metrics.stabilityScore}
                    <span className="text-xs text-[var(--muted)]"> /100</span>
                  </span>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--raised)]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${analysis.metrics.stabilityScore}%`,
                      backgroundColor: postureMeta.color,
                    }}
                  />
                </div>
                <div className="mt-1.5 flex justify-between font-mono-num text-[11px] text-[var(--muted)]">
                  <span>0</span>
                  <span>100</span>
                </div>
              </div>

              <div className="grid grid-cols-2 divide-x divide-[var(--border)] border-t border-[var(--border)]">
                <div className="p-4">
                  <p className="text-xs text-[var(--muted)]">
                    Inclinación cabeza
                  </p>
                  <p className="mt-1 font-mono-num text-[20px] font-medium text-[var(--text)]">
                    {analysis.metrics.headTiltDeg.toFixed(1)}°
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs text-[var(--muted)]">
                    Simetría hombros
                  </p>
                  <p className="mt-1 font-mono-num text-[20px] font-medium text-[var(--text)]">
                    {analysis.metrics.shoulderSymmetry}%
                  </p>
                </div>
              </div>

              <div className="border-t border-[var(--rule)] px-4 py-3 text-xs text-[var(--muted)]">
                Lectura: <span className="text-[var(--text)]">{analysis.reason}</span>
              </div>
            </Card>
          </div>

          <div>
            <h2 className="mb-2 text-[16px] font-semibold text-[var(--text)]">
              Recomendación actual
            </h2>
            <Card>
              <CardContent className="p-5">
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
                    <p className="text-[13px] leading-relaxed text-[var(--text)]">
                      {latestRecommendation.message}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 divide-x divide-[var(--border)] -mx-5 -mt-5 mb-4">
                    <div className="px-5 pt-5 pb-4">
                      <p className="text-xs text-[var(--muted)]">Inclinación</p>
                      <p className="mt-1 font-mono-num text-[28px] font-semibold leading-none text-[var(--muted)]">
                        —
                      </p>
                    </div>
                    <div className="px-5 pt-5 pb-4">
                      <p className="text-xs text-[var(--muted)]">Simetría</p>
                      <p className="mt-1 font-mono-num text-[28px] font-semibold leading-none text-[var(--muted)]">
                        —
                      </p>
                    </div>
                  </div>
                )}
                <p className="mt-4 border-t border-[var(--rule)] pt-3 text-[11px] text-[var(--muted)]">
                  Orientación ergonómica preventiva. No sustituye valoración médica.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

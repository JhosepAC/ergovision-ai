import type { RefObject } from 'react'
import { AlertCircle, Camera, CameraOff, PauseCircle } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import type { CameraStatus } from '@/types/posture'

interface WebcamFeedProps {
  videoRef: RefObject<HTMLVideoElement | null>
  canvasRef: RefObject<HTMLCanvasElement | null>
  cameraStatus: CameraStatus
  error: string | null
  onStartCamera: () => void
  detectionReady?: boolean
}

export function WebcamFeed({
  videoRef,
  canvasRef,
  cameraStatus,
  error,
  onStartCamera,
  detectionReady = false,
}: WebcamFeedProps) {
  const isStreaming = cameraStatus === 'active' || cameraStatus === 'paused'

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#060913]">
      <video
        ref={videoRef}
        playsInline
        muted
        className={`h-full w-full -scale-x-100 object-cover transition-opacity duration-200 ${
          isStreaming ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Mirrored canvas overlay so landmarks align with mirrored video */}
      <canvas
        ref={canvasRef}
        className={`pointer-events-none absolute inset-0 h-full w-full -scale-x-100 ${
          isStreaming ? 'block' : 'hidden'
        }`}
      />

      {/* Precision corner reticles */}
      {isStreaming && (
        <div className="pointer-events-none absolute inset-3">
          <span className="absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-[#22D3EE]/50 rounded-tl-xs" />
          <span className="absolute top-0 right-0 h-4 w-4 border-t-2 border-r-2 border-[#22D3EE]/50 rounded-tr-xs" />
          <span className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-[#22D3EE]/50 rounded-bl-xs" />
          <span className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-[#22D3EE]/50 rounded-br-xs" />
        </div>
      )}

      {/* Top-left camera active indicator */}
      {isStreaming && (
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <Badge variant={cameraStatus === 'active' ? 'success' : 'warning'}>
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                cameraStatus === 'active'
                  ? 'bg-[#10B981] animate-pulse'
                  : 'bg-[#F59E0B]'
              }`}
            />
            {cameraStatus === 'active' ? 'Cámara activa' : 'En pausa'}
          </Badge>
          {cameraStatus === 'active' && (
            <Badge variant={detectionReady ? 'secondary' : 'muted'}>
              {detectionReady ? 'IA conectada' : 'Cargando modelo...'}
            </Badge>
          )}
        </div>
      )}

      {/* Paused overlay */}
      {cameraStatus === 'paused' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 backdrop-blur-xs">
          <PauseCircle className="h-10 w-10 text-[#F59E0B]" />
          <p className="mt-2 text-sm font-medium text-white">
            Análisis en pausa
          </p>
          <p className="text-xs text-slate-300">
            Pulsa reanudar para continuar evaluando tu postura
          </p>
        </div>
      )}

      {/* Idle / Stopped / Error overlay */}
      {!isStreaming && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
          {cameraStatus === 'error' ? (
            <>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EF4444]/15 text-[#EF4444]">
                <AlertCircle className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-medium text-white">
                No se pudo acceder a la cámara
              </p>
              <p className="mt-1 max-w-md text-xs text-slate-300">{error}</p>
              <Button onClick={onStartCamera} className="mt-4" size="sm">
                <Camera className="h-4 w-4" />
                Reintentar acceso
              </Button>
            </>
          ) : (
            <>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#6366F1]/15 text-[#818CF8]">
                <CameraOff className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-medium text-white">
                {cameraStatus === 'requesting'
                  ? 'Solicitando permiso de cámara...'
                  : 'Cámara desactivada'}
              </p>
              <p className="mt-1 max-w-md text-xs text-slate-400">
                Tu privacidad es lo primero: no solicitamos acceso hasta que pulses iniciar y todo el procesamiento ocurre en tu navegador.
              </p>
              <Button
                onClick={onStartCamera}
                disabled={cameraStatus === 'requesting'}
                className="mt-4"
              >
                <Camera className="h-4 w-4" />
                {cameraStatus === 'requesting'
                  ? 'Conectando...'
                  : 'Activar cámara'}
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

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
    <div className="relative aspect-video w-full overflow-hidden rounded-[6px] border border-[var(--border)] bg-[#0c0c0e]">
      <video
        ref={videoRef}
        playsInline
        muted
        className={`h-full w-full -scale-x-100 object-cover ${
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

      {/* Top-left opaque status bar */}
      {isStreaming && (
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <Badge variant={cameraStatus === 'active' ? 'success' : 'warning'}>
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor:
                  cameraStatus === 'active' ? '#5fc39c' : '#d9a441',
              }}
            />
            {cameraStatus === 'active' ? 'Cámara activa' : 'En pausa'}
          </Badge>
          {cameraStatus === 'active' && (
            <Badge variant={detectionReady ? 'secondary' : 'muted'}>
              {detectionReady ? 'PoseLandmarker listo' : 'Cargando modelo'}
            </Badge>
          )}
        </div>
      )}

      {/* Paused overlay (opaque scrim, no blur) */}
      {cameraStatus === 'paused' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#131217]/85">
          <PauseCircle className="h-8 w-8 text-[var(--warning)]" strokeWidth={1.6} />
          <p className="mt-2 text-[14px] font-medium text-white">
            Análisis en pausa
          </p>
          <p className="mt-0.5 text-xs text-[#8a8c92]">
            Pulsa reanudar para continuar evaluando tu postura.
          </p>
        </div>
      )}

      {/* Idle / Stopped / Error overlay */}
      {!isStreaming && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
          {cameraStatus === 'error' ? (
            <>
              <AlertCircle className="h-7 w-7 text-[var(--negative)]" strokeWidth={1.6} />
              <p className="mt-3 text-[14px] font-medium text-white">
                No se pudo acceder a la cámara
              </p>
              <p className="mt-1 max-w-md text-xs text-[#8a8c92]">{error}</p>
              <Button onClick={onStartCamera} className="mt-4" size="sm">
                <Camera className="h-3.5 w-3.5" />
                Reintentar acceso
              </Button>
            </>
          ) : (
            <>
              <CameraOff className="h-10 w-10 text-[#8a8c92]" strokeWidth={1.6} />
              <p className="mt-3 text-[14px] font-medium text-white">
                {cameraStatus === 'requesting'
                  ? 'Solicitando permiso de cámara'
                  : 'Cámara desactivada'}
              </p>
              <p className="mt-1 max-w-md text-xs text-[#8a8c92]">
                El análisis se ejecuta localmente en tu navegador. No solicitamos acceso hasta que pulses activar.
              </p>
              <Button
                onClick={onStartCamera}
                disabled={cameraStatus === 'requesting'}
                className="mt-4"
              >
                <Camera className="h-3.5 w-3.5" />
                {cameraStatus === 'requesting'
                  ? 'Conectando...'
                  : 'Activar cámara'}
              </Button>
              {cameraStatus !== 'requesting' && (
                <div className="mt-4 flex items-center gap-4">
                  {[
                    'Sin grabación',
                    'Sin envío de datos',
                    'Sin almacenamiento de video',
                  ].map((label) => (
                    <span
                      key={label}
                      className="flex items-center gap-1 text-[10px] text-[var(--muted)]"
                    >
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 12 12"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                      >
                        <circle cx="6" cy="6" r="5.25" stroke="currentColor" strokeWidth="1.25" />
                        <path
                          d="M3.5 6l1.75 1.75 3.25-3.25"
                          stroke="currentColor"
                          strokeWidth="1.25"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      {label}
                    </span>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}

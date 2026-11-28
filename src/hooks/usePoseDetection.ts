import { useEffect, useRef, useState, type RefObject } from 'react'
import { PoseDetectionService } from '@/services/vision/PoseDetectionService'
import type {
  CameraStatus,
  NormalizedLandmark,
  PostureStatus,
} from '@/types/posture'

interface UsePoseDetectionOptions {
  videoRef: RefObject<HTMLVideoElement | null>
  canvasRef: RefObject<HTMLCanvasElement | null>
  cameraStatus: CameraStatus
  postureStatus: PostureStatus
  onLandmarks: (landmarks: NormalizedLandmark[] | null) => void
}

const TARGET_INTERVAL_MS = 66 // ~15 FPS to keep UI smooth and responsive

export function usePoseDetection({
  videoRef,
  canvasRef,
  cameraStatus,
  postureStatus,
  onLandmarks,
}: UsePoseDetectionOptions) {
  const [isModelReady, setIsModelReady] = useState(false)
  const [modelError, setModelError] = useState<string | null>(null)
  const isDetecting = cameraStatus === 'active' && isModelReady

  const serviceRef = useRef<PoseDetectionService | null>(null)
  const postureStatusRef = useRef<PostureStatus>(postureStatus)
  const onLandmarksRef = useRef(onLandmarks)

  useEffect(() => {
    postureStatusRef.current = postureStatus
  }, [postureStatus])

  useEffect(() => {
    onLandmarksRef.current = onLandmarks
  }, [onLandmarks])

  // Initialize MediaPipe PoseLandmarker when camera becomes active
  useEffect(() => {
    if (cameraStatus !== 'active') return

    let cancelled = false
    if (!serviceRef.current) {
      serviceRef.current = new PoseDetectionService()
    }

    if (!serviceRef.current.isReady) {
      serviceRef.current
        .initialize()
        .then(() => {
          if (!cancelled) {
            setIsModelReady(true)
            setModelError(null)
          }
        })
        .catch(() => {
          if (!cancelled) {
            setModelError(
              'No se pudo cargar el modelo de detección corporal. Verifica tu conexión a internet.'
            )
          }
        })
    } else {
      setIsModelReady(true)
    }

    return () => {
      cancelled = true
    }
  }, [cameraStatus])

  // Run throttled rAF detection loop while camera is active & model is ready
  useEffect(() => {
    if (cameraStatus !== 'active' || !isModelReady) {
      return
    }

    let rafId = 0
    let lastProcessedMs = 0
    let lastVideoTime = -1

    const loop = (now: number) => {
      const video = videoRef.current
      const canvas = canvasRef.current
      const service = serviceRef.current

      if (
        video &&
        canvas &&
        service?.isReady &&
        video.readyState >= 2 &&
        now - lastProcessedMs >= TARGET_INTERVAL_MS
      ) {
        if (video.currentTime !== lastVideoTime) {
          lastVideoTime = video.currentTime
          lastProcessedMs = now

          if (
            canvas.width !== video.videoWidth ||
            canvas.height !== video.videoHeight
          ) {
            canvas.width = video.videoWidth || 640
            canvas.height = video.videoHeight || 480
          }

          const landmarks = service.detectForVideo(video, now)
          onLandmarksRef.current(landmarks)

          const ctx = canvas.getContext('2d')
          if (ctx) {
            PoseDetectionService.drawPoseOverlay(
              ctx,
              canvas.width,
              canvas.height,
              landmarks,
              postureStatusRef.current
            )
          }
        }
      }

      rafId = requestAnimationFrame(loop)
    }

    rafId = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(rafId)
    }
  }, [cameraStatus, isModelReady, videoRef, canvasRef])

  // Dispose MediaPipe resources on unmount
  useEffect(() => {
    return () => {
      serviceRef.current?.dispose()
      serviceRef.current = null
    }
  }, [])

  return {
    isModelReady,
    isDetecting,
    modelError,
  }
}

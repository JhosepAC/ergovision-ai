import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision'
import type { NormalizedLandmark, PostureStatus } from '@/types/posture'

const WASM_BASE_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm'
const MODEL_ASSET_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'

/** MediaPipe Pose landmark indices used for ergonomic posture tracking. */
export const POSE_INDEX = {
  NOSE: 0,
  LEFT_EAR: 7,
  RIGHT_EAR: 8,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
} as const

const SKELETON_CONNECTIONS: Array<[number, number]> = [
  [POSE_INDEX.LEFT_EAR, POSE_INDEX.NOSE],
  [POSE_INDEX.RIGHT_EAR, POSE_INDEX.NOSE],
  [POSE_INDEX.LEFT_SHOULDER, POSE_INDEX.RIGHT_SHOULDER],
  [POSE_INDEX.LEFT_SHOULDER, POSE_INDEX.LEFT_HIP],
  [POSE_INDEX.RIGHT_SHOULDER, POSE_INDEX.RIGHT_HIP],
  [POSE_INDEX.LEFT_HIP, POSE_INDEX.RIGHT_HIP],
]

const STATUS_COLORS: Record<PostureStatus, string> = {
  GOOD: '#10B981',
  WARNING: '#F59E0B',
  POOR: '#EF4444',
  UNKNOWN: '#22D3EE',
}

export class PoseDetectionService {
  private landmarker: PoseLandmarker | null = null
  private initializing: Promise<void> | null = null

  get isReady(): boolean {
    return this.landmarker !== null
  }

  async initialize(): Promise<void> {
    if (this.landmarker) return
    if (this.initializing) return this.initializing

    this.initializing = (async () => {
      const vision = await FilesetResolver.forVisionTasks(WASM_BASE_URL)
      try {
        this.landmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: MODEL_ASSET_URL,
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
          minPoseDetectionConfidence: 0.5,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        })
      } catch {
        // Fallback to CPU delegate when WebGL/GPU is unavailable
        this.landmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: MODEL_ASSET_URL,
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
          minPoseDetectionConfidence: 0.5,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        })
      }
    })()

    try {
      await this.initializing
    } finally {
      this.initializing = null
    }
  }

  detectForVideo(
    video: HTMLVideoElement,
    timestampMs: number
  ): NormalizedLandmark[] | null {
    if (!this.landmarker || video.readyState < 2) {
      return null
    }
    const result = this.landmarker.detectForVideo(video, timestampMs)
    if (!result.landmarks || result.landmarks.length === 0) {
      return null
    }
    return result.landmarks[0]
  }

  dispose(): void {
    if (this.landmarker) {
      this.landmarker.close()
      this.landmarker = null
    }
  }

  static drawPoseOverlay(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    landmarks: NormalizedLandmark[] | null,
    status: PostureStatus
  ): void {
    ctx.clearRect(0, 0, width, height)
    if (!landmarks || landmarks.length === 0) return

    const accent = STATUS_COLORS[status]

    // Draw skeleton connections
    ctx.lineWidth = 2.5
    ctx.strokeStyle = accent
    ctx.lineCap = 'round'

    for (const [startIdx, endIdx] of SKELETON_CONNECTIONS) {
      const a = landmarks[startIdx]
      const b = landmarks[endIdx]
      if (!a || !b) continue
      if ((a.visibility ?? 1) < 0.35 || (b.visibility ?? 1) < 0.35) continue

      ctx.beginPath()
      ctx.moveTo(a.x * width, a.y * height)
      ctx.lineTo(b.x * width, b.y * height)
      ctx.stroke()
    }

    // Draw cervical alignment guide between nose and shoulder midpoint
    const nose = landmarks[POSE_INDEX.NOSE]
    const ls = landmarks[POSE_INDEX.LEFT_SHOULDER]
    const rs = landmarks[POSE_INDEX.RIGHT_SHOULDER]
    if (
      nose &&
      ls &&
      rs &&
      (ls.visibility ?? 1) >= 0.35 &&
      (rs.visibility ?? 1) >= 0.35
    ) {
      const midX = ((ls.x + rs.x) / 2) * width
      const midY = ((ls.y + rs.y) / 2) * height
      ctx.save()
      ctx.setLineDash([4, 4])
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.7)'
      ctx.lineWidth = 1.75
      ctx.beginPath()
      ctx.moveTo(nose.x * width, nose.y * height)
      ctx.lineTo(midX, midY)
      ctx.stroke()
      ctx.restore()
    }

    // Draw key ergonomic landmarks
    const keyIndices = Object.values(POSE_INDEX)
    for (const idx of keyIndices) {
      const pt = landmarks[idx]
      if (!pt || (pt.visibility ?? 1) < 0.35) continue

      const x = pt.x * width
      const y = pt.y * height

      ctx.beginPath()
      ctx.arc(x, y, 5, 0, Math.PI * 2)
      ctx.fillStyle = '#0B1020'
      ctx.fill()
      ctx.lineWidth = 2
      ctx.strokeStyle = accent
      ctx.stroke()
    }
  }
}

import { POSE_INDEX } from '@/services/vision/PoseDetectionService'
import type {
  CalibrationBaseline,
  NormalizedLandmark,
  PostureMetrics,
} from '@/types/posture'

const MIN_VISIBILITY = 0.35
const MIN_SHOULDER_WIDTH = 0.05

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function isLandmarkVisible(
  landmark: NormalizedLandmark | undefined,
  minVisibility = MIN_VISIBILITY
): landmark is NormalizedLandmark {
  return Boolean(landmark && (landmark.visibility ?? 1) >= minVisibility)
}

export function hasRequiredLandmarks(
  landmarks: NormalizedLandmark[] | null | undefined
): landmarks is NormalizedLandmark[] {
  if (!landmarks || landmarks.length < 13) return false
  return (
    isLandmarkVisible(landmarks[POSE_INDEX.NOSE]) &&
    isLandmarkVisible(landmarks[POSE_INDEX.LEFT_EAR]) &&
    isLandmarkVisible(landmarks[POSE_INDEX.RIGHT_EAR]) &&
    isLandmarkVisible(landmarks[POSE_INDEX.LEFT_SHOULDER]) &&
    isLandmarkVisible(landmarks[POSE_INDEX.RIGHT_SHOULDER])
  )
}

/**
 * Computes lateral head tilt angle in degrees relative to the horizontal axis.
 * 0 deg means ears are level.
 */
export function computeHeadTiltDeg(
  leftEar: NormalizedLandmark,
  rightEar: NormalizedLandmark
): number {
  const dx = leftEar.x - rightEar.x
  const dy = leftEar.y - rightEar.y
  if (Math.abs(dx) < 1e-5 && Math.abs(dy) < 1e-5) return 0
  let angle = (Math.atan2(dy, dx) * 180) / Math.PI
  // Normalize to [-90, 90] regardless of left/right orientation
  if (angle > 90) angle -= 180
  if (angle < -90) angle += 180
  return Math.abs(angle)
}

/**
 * Computes normalized vertical shoulder asymmetry relative to shoulder width.
 */
export function computeShoulderDiff(
  leftShoulder: NormalizedLandmark,
  rightShoulder: NormalizedLandmark
): number {
  const shoulderWidth = Math.max(
    MIN_SHOULDER_WIDTH,
    Math.hypot(leftShoulder.x - rightShoulder.x, leftShoulder.y - rightShoulder.y)
  )
  return Math.abs(leftShoulder.y - rightShoulder.y) / shoulderWidth
}

/**
 * Computes relative vertical distance between nose and shoulder midpoint,
 * normalized by shoulder width.
 */
export function computeHeadShoulderRatio(
  nose: NormalizedLandmark,
  leftShoulder: NormalizedLandmark,
  rightShoulder: NormalizedLandmark
): number {
  const shoulderWidth = Math.max(
    MIN_SHOULDER_WIDTH,
    Math.hypot(leftShoulder.x - rightShoulder.x, leftShoulder.y - rightShoulder.y)
  )
  const shoulderMidY = (leftShoulder.y + rightShoulder.y) / 2
  return (shoulderMidY - nose.y) / shoulderWidth
}

/**
 * Approximates 2D forward head posture using vertical compression between
 * ear midpoint and shoulder midpoint normalized by shoulder width.
 */
export function computeForwardHeadProxy(
  leftEar: NormalizedLandmark,
  rightEar: NormalizedLandmark,
  leftShoulder: NormalizedLandmark,
  rightShoulder: NormalizedLandmark
): number {
  const shoulderWidth = Math.max(
    MIN_SHOULDER_WIDTH,
    Math.hypot(leftShoulder.x - rightShoulder.x, leftShoulder.y - rightShoulder.y)
  )
  const earMidY = (leftEar.y + rightEar.y) / 2
  const shoulderMidY = (leftShoulder.y + rightShoulder.y) / 2
  return (shoulderMidY - earMidY) / shoulderWidth
}

export function extractBaselineFromLandmarks(
  landmarks: NormalizedLandmark[]
): CalibrationBaseline | null {
  if (!hasRequiredLandmarks(landmarks)) return null

  const nose = landmarks[POSE_INDEX.NOSE]
  const leftEar = landmarks[POSE_INDEX.LEFT_EAR]
  const rightEar = landmarks[POSE_INDEX.RIGHT_EAR]
  const leftShoulder = landmarks[POSE_INDEX.LEFT_SHOULDER]
  const rightShoulder = landmarks[POSE_INDEX.RIGHT_SHOULDER]

  return {
    headTiltDeg: computeHeadTiltDeg(leftEar, rightEar),
    forwardHeadRatio: computeForwardHeadProxy(
      leftEar,
      rightEar,
      leftShoulder,
      rightShoulder
    ),
    shoulderDiff: computeShoulderDiff(leftShoulder, rightShoulder),
    headShoulderRatio: computeHeadShoulderRatio(
      nose,
      leftShoulder,
      rightShoulder
    ),
    capturedAt: Date.now(),
  }
}

export function computePostureMetrics(
  landmarks: NormalizedLandmark[],
  baseline: CalibrationBaseline | null
): PostureMetrics {
  const nose = landmarks[POSE_INDEX.NOSE]
  const leftEar = landmarks[POSE_INDEX.LEFT_EAR]
  const rightEar = landmarks[POSE_INDEX.RIGHT_EAR]
  const leftShoulder = landmarks[POSE_INDEX.LEFT_SHOULDER]
  const rightShoulder = landmarks[POSE_INDEX.RIGHT_SHOULDER]

  const rawHeadTilt = computeHeadTiltDeg(leftEar, rightEar)
  const rawShoulderDiff = computeShoulderDiff(leftShoulder, rightShoulder)
  const rawHeadShoulder = computeHeadShoulderRatio(
    nose,
    leftShoulder,
    rightShoulder
  )
  const rawForwardProxy = computeForwardHeadProxy(
    leftEar,
    rightEar,
    leftShoulder,
    rightShoulder
  )

  const headTiltDeg = baseline
    ? Math.abs(rawHeadTilt - baseline.headTiltDeg)
    : rawHeadTilt

  const shoulderDiff = baseline
    ? Math.abs(rawShoulderDiff - baseline.shoulderDiff)
    : rawShoulderDiff

  // Positive drop means head moved closer to shoulders (forward/slouch in 2D)
  const forwardHeadRatio = baseline
    ? Math.max(0, baseline.forwardHeadRatio - rawForwardProxy)
    : Math.max(0, 0.52 - rawForwardProxy)

  const headShoulderRatio = rawHeadShoulder

  const shoulderSymmetry = Math.round(clamp(100 - shoulderDiff * 380, 0, 100))

  const tiltPenalty = clamp(headTiltDeg * 2.2, 0, 45)
  const shoulderPenalty = clamp(shoulderDiff * 260, 0, 35)
  const forwardPenalty = clamp(forwardHeadRatio * 180, 0, 40)
  const stabilityScore = Math.round(
    clamp(100 - tiltPenalty - shoulderPenalty - forwardPenalty, 0, 100)
  )

  return {
    headTiltDeg: Number(headTiltDeg.toFixed(1)),
    forwardHeadRatio: Number(forwardHeadRatio.toFixed(3)),
    shoulderDiff: Number(shoulderDiff.toFixed(3)),
    headShoulderRatio: Number(headShoulderRatio.toFixed(3)),
    shoulderSymmetry,
    stabilityScore,
  }
}

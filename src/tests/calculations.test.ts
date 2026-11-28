import { describe, expect, it } from 'vitest'
import { POSE_INDEX } from '@/services/vision/PoseDetectionService'
import type { NormalizedLandmark } from '@/types/posture'
import {
  computeHeadShoulderRatio,
  computeHeadTiltDeg,
  computePostureMetrics,
  computeShoulderDiff,
  extractBaselineFromLandmarks,
  hasRequiredLandmarks,
} from '@/utils/calculations'

function makeNeutralLandmarks(): NormalizedLandmark[] {
  const arr: NormalizedLandmark[] = Array.from({ length: 25 }, () => ({
    x: 0.5,
    y: 0.5,
    z: 0,
    visibility: 0.99,
  }))
  arr[POSE_INDEX.NOSE] = { x: 0.5, y: 0.3, z: 0, visibility: 0.99 }
  arr[POSE_INDEX.LEFT_EAR] = { x: 0.56, y: 0.3, z: 0, visibility: 0.99 }
  arr[POSE_INDEX.RIGHT_EAR] = { x: 0.44, y: 0.3, z: 0, visibility: 0.99 }
  arr[POSE_INDEX.LEFT_SHOULDER] = { x: 0.65, y: 0.55, z: 0, visibility: 0.99 }
  arr[POSE_INDEX.RIGHT_SHOULDER] = { x: 0.35, y: 0.55, z: 0, visibility: 0.99 }
  return arr
}

describe('calculations', () => {
  it('validates required landmarks and visibility', () => {
    const valid = makeNeutralLandmarks()
    expect(hasRequiredLandmarks(valid)).toBe(true)

    const lowVis = makeNeutralLandmarks()
    lowVis[POSE_INDEX.NOSE] = { x: 0.5, y: 0.3, visibility: 0.1 }
    expect(hasRequiredLandmarks(lowVis)).toBe(false)
    expect(hasRequiredLandmarks(null)).toBe(false)
  })

  it('computes 0 degree head tilt when ears are level', () => {
    const tilt = computeHeadTiltDeg(
      { x: 0.56, y: 0.3 },
      { x: 0.44, y: 0.3 }
    )
    expect(tilt).toBeCloseTo(0, 4)
  })

  it('computes ~45 degree head tilt for equal dx and dy', () => {
    const tilt = computeHeadTiltDeg(
      { x: 0.6, y: 0.4 },
      { x: 0.5, y: 0.3 }
    )
    expect(tilt).toBeCloseTo(45, 1)
  })

  it('computes normalized shoulder difference', () => {
    const diff = computeShoulderDiff(
      { x: 0.65, y: 0.55 },
      { x: 0.35, y: 0.55 }
    )
    expect(diff).toBeCloseTo(0, 4)

    const tilted = computeShoulderDiff(
      { x: 0.65, y: 0.6 },
      { x: 0.35, y: 0.5 }
    )
    expect(tilted).toBeGreaterThan(0.25)
  })

  it('computes head-shoulder ratio and calibrated metrics', () => {
    const neutral = makeNeutralLandmarks()
    const ratio = computeHeadShoulderRatio(
      neutral[POSE_INDEX.NOSE],
      neutral[POSE_INDEX.LEFT_SHOULDER],
      neutral[POSE_INDEX.RIGHT_SHOULDER]
    )
    expect(ratio).toBeGreaterThan(0.7)

    const baseline = extractBaselineFromLandmarks(neutral)
    expect(baseline).not.toBeNull()

    const metrics = computePostureMetrics(neutral, baseline)
    expect(metrics.headTiltDeg).toBe(0)
    expect(metrics.shoulderSymmetry).toBe(100)
    expect(metrics.stabilityScore).toBe(100)
  })
})

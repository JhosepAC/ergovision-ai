import { describe, expect, it } from 'vitest'
import { PostureAnalyzer } from '@/services/posture/PostureAnalyzer'
import { POSE_INDEX } from '@/services/vision/PoseDetectionService'
import type { NormalizedLandmark } from '@/types/posture'

function makeLandmarks(overrides?: {
  earDy?: number
  shoulderDy?: number
  earYOffset?: number
}): NormalizedLandmark[] {
  const earDy = overrides?.earDy ?? 0
  const shoulderDy = overrides?.shoulderDy ?? 0
  const earYOffset = overrides?.earYOffset ?? 0

  const arr: NormalizedLandmark[] = Array.from({ length: 25 }, () => ({
    x: 0.5,
    y: 0.5,
    visibility: 0.99,
  }))
  arr[POSE_INDEX.NOSE] = { x: 0.5, y: 0.3 + earYOffset, visibility: 0.99 }
  arr[POSE_INDEX.LEFT_EAR] = {
    x: 0.56,
    y: 0.3 + earYOffset + earDy,
    visibility: 0.99,
  }
  arr[POSE_INDEX.RIGHT_EAR] = {
    x: 0.44,
    y: 0.3 + earYOffset - earDy,
    visibility: 0.99,
  }
  arr[POSE_INDEX.LEFT_SHOULDER] = {
    x: 0.65,
    y: 0.55 + shoulderDy,
    visibility: 0.99,
  }
  arr[POSE_INDEX.RIGHT_SHOULDER] = {
    x: 0.35,
    y: 0.55 - shoulderDy,
    visibility: 0.99,
  }
  return arr
}

describe('PostureAnalyzer', () => {
  it('returns UNKNOWN when landmarks are missing or insufficient', () => {
    const analyzer = new PostureAnalyzer('medium')
    const result = analyzer.analyze(null)
    expect(result.status).toBe('UNKNOWN')
  })

  it('calibrates baseline and classifies neutral posture as GOOD', () => {
    const analyzer = new PostureAnalyzer('medium')
    const neutral = makeLandmarks()
    const baseline = analyzer.calibrate(neutral)
    expect(baseline).not.toBeNull()

    const result = analyzer.analyze(neutral)
    expect(result.isCalibrated).toBe(true)
    expect(result.status).toBe('GOOD')
    expect(result.metrics.stabilityScore).toBeGreaterThanOrEqual(90)
  })

  it('classifies moderate tilt as WARNING and severe tilt as POOR after smoothing', () => {
    const analyzer = new PostureAnalyzer('medium')
    const neutral = makeLandmarks()
    analyzer.calibrate(neutral)

    // Feed moderate head tilt (~11 degrees)
    const moderate = makeLandmarks({ earDy: 0.012 })
    let lastStatus = 'GOOD'
    for (let i = 0; i < 8; i++) {
      lastStatus = analyzer.analyze(moderate).status
    }
    expect(lastStatus).toBe('WARNING')

    // Feed severe head tilt (>20 degrees)
    const severe = makeLandmarks({ earDy: 0.035 })
    for (let i = 0; i < 8; i++) {
      lastStatus = analyzer.analyze(severe).status
    }
    expect(lastStatus).toBe('POOR')
  })

  it('respects temporal smoothing against a single noisy frame', () => {
    const analyzer = new PostureAnalyzer('medium')
    const neutral = makeLandmarks()
    analyzer.calibrate(neutral)

    for (let i = 0; i < 5; i++) {
      analyzer.analyze(neutral)
    }
    // Single outlier frame should not immediately flip status
    const spike = analyzer.analyze(makeLandmarks({ earDy: 0.04 }))
    expect(spike.status).toBe('GOOD')
  })
})

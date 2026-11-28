import type {
  CalibrationBaseline,
  DetectionSensitivity,
  NormalizedLandmark,
  PostureAnalysisResult,
  PostureMetrics,
  PostureStatus,
} from '@/types/posture'
import {
  computePostureMetrics,
  extractBaselineFromLandmarks,
  hasRequiredLandmarks,
} from '@/utils/calculations'

interface ThresholdConfig {
  headTiltWarn: number
  headTiltPoor: number
  shoulderWarn: number
  shoulderPoor: number
  forwardWarn: number
  forwardPoor: number
}

const SENSITIVITY_THRESHOLDS: Record<DetectionSensitivity, ThresholdConfig> = {
  low: {
    headTiltWarn: 13,
    headTiltPoor: 22,
    shoulderWarn: 0.11,
    shoulderPoor: 0.18,
    forwardWarn: 0.14,
    forwardPoor: 0.24,
  },
  medium: {
    headTiltWarn: 9,
    headTiltPoor: 16,
    shoulderWarn: 0.08,
    shoulderPoor: 0.14,
    forwardWarn: 0.1,
    forwardPoor: 0.18,
  },
  high: {
    headTiltWarn: 6,
    headTiltPoor: 12,
    shoulderWarn: 0.055,
    shoulderPoor: 0.1,
    forwardWarn: 0.07,
    forwardPoor: 0.13,
  },
}

const EMPTY_METRICS: PostureMetrics = {
  headTiltDeg: 0,
  forwardHeadRatio: 0,
  shoulderDiff: 0,
  headShoulderRatio: 0,
  shoulderSymmetry: 100,
  stabilityScore: 0,
}

export class PostureAnalyzer {
  private baseline: CalibrationBaseline | null = null
  private sensitivity: DetectionSensitivity = 'medium'
  private smoothedMetrics: PostureMetrics | null = null
  private statusWindow: PostureStatus[] = []
  private readonly windowSize = 6
  private readonly emaAlpha = 0.35

  constructor(sensitivity: DetectionSensitivity = 'medium') {
    this.sensitivity = sensitivity
  }

  setSensitivity(sensitivity: DetectionSensitivity): void {
    this.sensitivity = sensitivity
  }

  getBaseline(): CalibrationBaseline | null {
    return this.baseline
  }

  calibrate(landmarks: NormalizedLandmark[] | null): CalibrationBaseline | null {
    if (!landmarks) return null
    const next = extractBaselineFromLandmarks(landmarks)
    if (next) {
      this.baseline = next
      this.smoothedMetrics = null
      this.statusWindow = []
    }
    return next
  }

  resetCalibration(): void {
    this.baseline = null
    this.smoothedMetrics = null
    this.statusWindow = []
  }

  analyze(
    landmarks: NormalizedLandmark[] | null,
    timestamp = Date.now()
  ): PostureAnalysisResult {
    if (!hasRequiredLandmarks(landmarks)) {
      this.pushStatus('UNKNOWN')
      return {
        status: this.resolveSmoothedStatus('UNKNOWN'),
        metrics: this.smoothedMetrics ?? EMPTY_METRICS,
        isCalibrated: this.baseline !== null,
        reason: 'Landmarks insuficientes',
        timestamp,
      }
    }

    const raw = computePostureMetrics(landmarks, this.baseline)
    const smoothed = this.smoothMetrics(raw)
    const { status, reason } = this.classify(smoothed)
    this.pushStatus(status)

    return {
      status: this.resolveSmoothedStatus(status),
      metrics: smoothed,
      isCalibrated: this.baseline !== null,
      reason,
      timestamp,
    }
  }

  private smoothMetrics(raw: PostureMetrics): PostureMetrics {
    if (!this.smoothedMetrics) {
      this.smoothedMetrics = raw
      return raw
    }

    const a = this.emaAlpha
    const lerp = (prev: number, next: number) => prev * (1 - a) + next * a

    const smoothed: PostureMetrics = {
      headTiltDeg: Number(
        lerp(this.smoothedMetrics.headTiltDeg, raw.headTiltDeg).toFixed(1)
      ),
      forwardHeadRatio: Number(
        lerp(this.smoothedMetrics.forwardHeadRatio, raw.forwardHeadRatio).toFixed(3)
      ),
      shoulderDiff: Number(
        lerp(this.smoothedMetrics.shoulderDiff, raw.shoulderDiff).toFixed(3)
      ),
      headShoulderRatio: Number(
        lerp(this.smoothedMetrics.headShoulderRatio, raw.headShoulderRatio).toFixed(3)
      ),
      shoulderSymmetry: Math.round(
        lerp(this.smoothedMetrics.shoulderSymmetry, raw.shoulderSymmetry)
      ),
      stabilityScore: Math.round(
        lerp(this.smoothedMetrics.stabilityScore, raw.stabilityScore)
      ),
    }

    this.smoothedMetrics = smoothed
    return smoothed
  }

  private classify(metrics: PostureMetrics): {
    status: PostureStatus
    reason: string
  } {
    const t = SENSITIVITY_THRESHOLDS[this.sensitivity]

    if (
      metrics.headTiltDeg >= t.headTiltPoor ||
      metrics.shoulderDiff >= t.shoulderPoor ||
      metrics.forwardHeadRatio >= t.forwardPoor
    ) {
      if (metrics.forwardHeadRatio >= t.forwardPoor) {
        return { status: 'POOR', reason: 'Desviación pronunciada de cabeza hacia adelante' }
      }
      if (metrics.headTiltDeg >= t.headTiltPoor) {
        return { status: 'POOR', reason: 'Inclinación lateral pronunciada de cabeza' }
      }
      return { status: 'POOR', reason: 'Desnivel importante entre hombros' }
    }

    if (
      metrics.headTiltDeg >= t.headTiltWarn ||
      metrics.shoulderDiff >= t.shoulderWarn ||
      metrics.forwardHeadRatio >= t.forwardWarn
    ) {
      if (metrics.headTiltDeg >= t.headTiltWarn) {
        return { status: 'WARNING', reason: 'Inclinación moderada de cabeza' }
      }
      if (metrics.forwardHeadRatio >= t.forwardWarn) {
        return { status: 'WARNING', reason: 'Ligero adelantamiento de cabeza' }
      }
      return { status: 'WARNING', reason: 'Ligero desnivel de hombros' }
    }

    return { status: 'GOOD', reason: 'Postura dentro del rango neutral' }
  }

  private pushStatus(status: PostureStatus): void {
    this.statusWindow.push(status)
    if (this.statusWindow.length > this.windowSize) {
      this.statusWindow.shift()
    }
  }

  private resolveSmoothedStatus(fallback: PostureStatus): PostureStatus {
    if (this.statusWindow.length === 0) return fallback
    const counts: Record<PostureStatus, number> = {
      GOOD: 0,
      WARNING: 0,
      POOR: 0,
      UNKNOWN: 0,
    }
    for (const s of this.statusWindow) {
      counts[s] += 1
    }

    let best: PostureStatus = fallback
    let bestCount = -1
    for (const key of ['GOOD', 'WARNING', 'POOR', 'UNKNOWN'] as const) {
      if (counts[key] > bestCount) {
        bestCount = counts[key]
        best = key
      }
    }
    return best
  }
}

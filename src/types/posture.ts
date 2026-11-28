export type PostureStatus = 'GOOD' | 'WARNING' | 'POOR' | 'UNKNOWN'

export type NavSection = 'dashboard' | 'analysis' | 'history' | 'settings'

export type CameraStatus =
  | 'idle'
  | 'requesting'
  | 'active'
  | 'paused'
  | 'stopped'
  | 'error'

export interface NormalizedLandmark {
  x: number
  y: number
  z?: number
  visibility?: number
}

export interface PostureMetrics {
  /** Lateral head tilt in degrees (ear-to-ear angle relative to horizontal). */
  headTiltDeg: number
  /** Approximate 2D forward head deviation (normalized ratio change vs calibration). */
  forwardHeadRatio: number
  /** Vertical difference between left and right shoulders (normalized). */
  shoulderDiff: number
  /** Relative vertical distance between head midpoint and shoulder midpoint (normalized). */
  headShoulderRatio: number
  /** Shoulder symmetry score from 0 to 100. */
  shoulderSymmetry: number
  /** Overall posture stability score from 0 to 100. */
  stabilityScore: number
}

export interface CalibrationBaseline {
  headTiltDeg: number
  forwardHeadRatio: number
  shoulderDiff: number
  headShoulderRatio: number
  capturedAt: number
}

export interface PostureAnalysisResult {
  status: PostureStatus
  metrics: PostureMetrics
  isCalibrated: boolean
  reason: string
  timestamp: number
}

export interface Recommendation {
  id: string
  status: PostureStatus
  title: string
  message: string
  timestamp: number
}

export interface SessionTimelinePoint {
  timeLabel: string
  elapsedSeconds: number
  stabilityScore: number
  headTiltDeg: number
  shoulderSymmetry: number
  status: PostureStatus
}

export interface SessionSummary {
  id: string
  startedAt: number
  endedAt: number
  durationSeconds: number
  goodSeconds: number
  warningSeconds: number
  poorSeconds: number
  unknownSeconds: number
  goodPercentage: number
  warningCount: number
  predominantStatus: PostureStatus
  avgStabilityScore: number
  topRecommendations: string[]
  timeline: SessionTimelinePoint[]
}

export type DetectionSensitivity = 'low' | 'medium' | 'high'
export type ThemeMode = 'dark' | 'light'

export interface AppSettings {
  selectedDeviceId: string
  soundEnabled: boolean
  remindersEnabled: boolean
  reminderIntervalMinutes: number
  sensitivity: DetectionSensitivity
  theme: ThemeMode
}

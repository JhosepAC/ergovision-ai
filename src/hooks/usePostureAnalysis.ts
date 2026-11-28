import { useCallback, useEffect, useRef, useState } from 'react'
import { PostureAnalyzer } from '@/services/posture/PostureAnalyzer'
import { RecommendationEngine } from '@/services/posture/RecommendationEngine'
import type {
  CameraStatus,
  DetectionSensitivity,
  NormalizedLandmark,
  PostureAnalysisResult,
  PostureStatus,
  Recommendation,
  SessionSummary,
  SessionTimelinePoint,
} from '@/types/posture'
import { formatDuration } from '@/utils/format'

interface UsePostureAnalysisOptions {
  cameraStatus: CameraStatus
  sensitivity: DetectionSensitivity
  soundEnabled: boolean
}

const INITIAL_ANALYSIS: PostureAnalysisResult = {
  status: 'UNKNOWN',
  metrics: {
    headTiltDeg: 0,
    forwardHeadRatio: 0,
    shoulderDiff: 0,
    headShoulderRatio: 0,
    shoulderSymmetry: 100,
    stabilityScore: 0,
  },
  isCalibrated: false,
  reason: 'Esperando detección',
  timestamp: Date.now(),
}

function playGentleTone() {
  try {
    const AudioCtx = window.AudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(528, ctx.currentTime)
    gain.gain.setValueAtTime(0.04, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.28)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.3)
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

export function usePostureAnalysis({
  cameraStatus,
  sensitivity,
  soundEnabled,
}: UsePostureAnalysisOptions) {
  const [analysis, setAnalysis] = useState<PostureAnalysisResult>(INITIAL_ANALYSIS)
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [isCalibrated, setIsCalibrated] = useState(false)
  const [monitoringSeconds, setMonitoringSeconds] = useState(0)
  const [goodSeconds, setGoodSeconds] = useState(0)
  const [warningSeconds, setWarningSeconds] = useState(0)
  const [poorSeconds, setPoorSeconds] = useState(0)
  const [unknownSeconds, setUnknownSeconds] = useState(0)
  const [warningCount, setWarningCount] = useState(0)
  const [timeline, setTimeline] = useState<SessionTimelinePoint[]>([])

  const analyzerRef = useRef(new PostureAnalyzer(sensitivity))
  const engineRef = useRef(new RecommendationEngine(12000))
  const latestLandmarksRef = useRef<NormalizedLandmark[] | null>(null)
  const latestAnalysisRef = useRef<PostureAnalysisResult>(INITIAL_ANALYSIS)
  const sessionStartedAtRef = useRef<number | null>(null)
  const prevStatusRef = useRef<PostureStatus>('UNKNOWN')

  useEffect(() => {
    analyzerRef.current.setSensitivity(sensitivity)
  }, [sensitivity])

  const handleLandmarks = useCallback(
    (landmarks: NormalizedLandmark[] | null) => {
      latestLandmarksRef.current = landmarks
      const result = analyzerRef.current.analyze(landmarks)
      latestAnalysisRef.current = result
      setAnalysis(result)

      if (
        (result.status === 'WARNING' || result.status === 'POOR') &&
        prevStatusRef.current === 'GOOD'
      ) {
        setWarningCount((c) => c + 1)
        if (soundEnabled) {
          playGentleTone()
        }
      }
      prevStatusRef.current = result.status

      const rec = engineRef.current.evaluate(result)
      if (rec) {
        setRecommendations((prev) => [rec, ...prev].slice(0, 20))
      }
    },
    [soundEnabled]
  )

  const calibrate = useCallback((): boolean => {
    const baseline = analyzerRef.current.calibrate(latestLandmarksRef.current)
    if (!baseline) return false
    setIsCalibrated(true)
    return true
  }, [])

  const resetSession = useCallback(() => {
    analyzerRef.current.resetCalibration()
    engineRef.current.reset()
    latestLandmarksRef.current = null
    latestAnalysisRef.current = INITIAL_ANALYSIS
    sessionStartedAtRef.current = null
    prevStatusRef.current = 'UNKNOWN'
    setAnalysis(INITIAL_ANALYSIS)
    setRecommendations([])
    setIsCalibrated(false)
    setMonitoringSeconds(0)
    setGoodSeconds(0)
    setWarningSeconds(0)
    setPoorSeconds(0)
    setUnknownSeconds(0)
    setWarningCount(0)
    setTimeline([])
  }, [])

  // Track elapsed session seconds and timeline samples while camera is active
  useEffect(() => {
    if (cameraStatus !== 'active') return

    if (sessionStartedAtRef.current === null) {
      sessionStartedAtRef.current = Date.now()
    }

    const timer = window.setInterval(() => {
      const current = latestAnalysisRef.current
      setMonitoringSeconds((prev) => {
        const next = prev + 1
        if (next % 5 === 0 || next === 1) {
          const point: SessionTimelinePoint = {
            timeLabel: formatDuration(next),
            elapsedSeconds: next,
            stabilityScore: current.metrics.stabilityScore,
            headTiltDeg: current.metrics.headTiltDeg,
            shoulderSymmetry: current.metrics.shoulderSymmetry,
            status: current.status,
          }
          setTimeline((t) => [...t.slice(-59), point])
        }
        return next
      })

      if (current.status === 'GOOD') setGoodSeconds((s) => s + 1)
      else if (current.status === 'WARNING') setWarningSeconds((s) => s + 1)
      else if (current.status === 'POOR') setPoorSeconds((s) => s + 1)
      else setUnknownSeconds((s) => s + 1)
    }, 1000)

    return () => {
      window.clearInterval(timer)
    }
  }, [cameraStatus])

  const buildSessionSummary = useCallback((): SessionSummary | null => {
    if (monitoringSeconds === 0) return null
    const startedAt = sessionStartedAtRef.current ?? Date.now() - monitoringSeconds * 1000
    const endedAt = Date.now()
    const classified = goodSeconds + warningSeconds + poorSeconds
    const goodPercentage =
      classified > 0 ? Math.round((goodSeconds / classified) * 100) : 0

    let predominantStatus: PostureStatus = 'UNKNOWN'
    const pairs: Array<[PostureStatus, number]> = [
      ['GOOD', goodSeconds],
      ['WARNING', warningSeconds],
      ['POOR', poorSeconds],
    ]
    pairs.sort((a, b) => b[1] - a[1])
    if (pairs[0][1] > 0) {
      predominantStatus = pairs[0][0]
    }

    const avgStabilityScore =
      timeline.length > 0
        ? Math.round(
            timeline.reduce((acc, p) => acc + p.stabilityScore, 0) /
              timeline.length
          )
        : 0

    const uniqueMessages = Array.from(
      new Set(recommendations.map((r) => r.message))
    ).slice(0, 3)

    return {
      id: `session-${startedAt}`,
      startedAt,
      endedAt,
      durationSeconds: monitoringSeconds,
      goodSeconds,
      warningSeconds,
      poorSeconds,
      unknownSeconds,
      goodPercentage,
      warningCount,
      predominantStatus,
      avgStabilityScore,
      topRecommendations: uniqueMessages,
      timeline,
    }
  }, [
    goodSeconds,
    monitoringSeconds,
    poorSeconds,
    recommendations,
    timeline,
    unknownSeconds,
    warningCount,
    warningSeconds,
  ])

  return {
    analysis,
    recommendations,
    isCalibrated,
    monitoringSeconds,
    goodSeconds,
    warningSeconds,
    poorSeconds,
    unknownSeconds,
    warningCount,
    timeline,
    handleLandmarks,
    calibrate,
    resetSession,
    buildSessionSummary,
  }
}

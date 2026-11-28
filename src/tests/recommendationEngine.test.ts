import { describe, expect, it } from 'vitest'
import { RecommendationEngine } from '@/services/posture/RecommendationEngine'
import type { PostureAnalysisResult } from '@/types/posture'

function makeResult(
  status: PostureAnalysisResult['status'],
  headTiltDeg = 0,
  shoulderSymmetry = 100
): PostureAnalysisResult {
  return {
    status,
    isCalibrated: true,
    reason: 'test',
    timestamp: Date.now(),
    metrics: {
      headTiltDeg,
      forwardHeadRatio: status === 'POOR' ? 0.2 : 0,
      shoulderDiff: 0,
      headShoulderRatio: 0.8,
      shoulderSymmetry,
      stabilityScore: status === 'GOOD' ? 95 : 50,
    },
  }
}

describe('RecommendationEngine', () => {
  it('emits distinct messages for GOOD, WARNING, POOR, and UNKNOWN', () => {
    const engine = new RecommendationEngine(10000)

    const good = engine.evaluate(makeResult('GOOD'), 1000)
    expect(good?.message).toContain('estable')

    const warn = engine.evaluate(makeResult('WARNING', 10), 2000)
    expect(warn?.message).toContain('inclinación moderada')

    const poor = engine.evaluate(makeResult('POOR'), 3000)
    expect(poor?.message).toContain('desviación postural importante')

    const unknown = engine.evaluate(makeResult('UNKNOWN'), 4000)
    expect(unknown?.message).toContain('puntos corporales')
  })

  it('prevents repetitive notifications within cooldown for the same status', () => {
    const engine = new RecommendationEngine(12000)

    const first = engine.evaluate(makeResult('WARNING', 10), 1000)
    expect(first).not.toBeNull()

    const duplicate = engine.evaluate(makeResult('WARNING', 10), 5000)
    expect(duplicate).toBeNull()

    const afterCooldown = engine.evaluate(makeResult('WARNING', 10), 14000)
    expect(afterCooldown).not.toBeNull()
  })
})

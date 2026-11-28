import { beforeEach, describe, expect, it } from 'vitest'
import type { SessionSummary } from '@/types/posture'
import {
  clearSessions,
  DEFAULT_SETTINGS,
  deleteSession,
  loadSessions,
  loadSettings,
  saveSession,
  saveSettings,
} from '@/utils/storage'

const sampleSession: SessionSummary = {
  id: 'session-1',
  startedAt: 1700000000000,
  endedAt: 1700000300000,
  durationSeconds: 300,
  goodSeconds: 240,
  warningSeconds: 45,
  poorSeconds: 15,
  unknownSeconds: 0,
  goodPercentage: 80,
  warningCount: 2,
  predominantStatus: 'GOOD',
  avgStabilityScore: 86,
  topRecommendations: ['Tu postura parece estable.'],
  timeline: [],
}

describe('localStorage persistence', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('saves, loads, deletes, and clears session summaries', () => {
    expect(loadSessions()).toEqual([])

    saveSession(sampleSession)
    saveSession({ ...sampleSession, id: 'session-2', durationSeconds: 120 })

    const loaded = loadSessions()
    expect(loaded).toHaveLength(2)
    expect(loaded[0].id).toBe('session-2')

    const afterDelete = deleteSession('session-1')
    expect(afterDelete).toHaveLength(1)
    expect(loadSessions()).toHaveLength(1)

    clearSessions()
    expect(loadSessions()).toEqual([])
  })

  it('saves and loads app settings with defaults', () => {
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS)

    saveSettings({
      ...DEFAULT_SETTINGS,
      soundEnabled: true,
      sensitivity: 'high',
      theme: 'light',
    })

    const loaded = loadSettings()
    expect(loaded.soundEnabled).toBe(true)
    expect(loaded.sensitivity).toBe('high')
    expect(loaded.theme).toBe('light')
  })
})

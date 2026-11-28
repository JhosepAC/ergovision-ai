import type { AppSettings, SessionSummary } from '@/types/posture'

export const SESSIONS_STORAGE_KEY = 'ergovision_sessions_v1'
export const SETTINGS_STORAGE_KEY = 'ergovision_settings_v1'

export const DEFAULT_SETTINGS: AppSettings = {
  selectedDeviceId: '',
  soundEnabled: false,
  remindersEnabled: true,
  reminderIntervalMinutes: 30,
  sensitivity: 'medium',
  theme: 'dark',
}

export function loadSessions(): SessionSummary[] {
  try {
    const raw = window.localStorage.getItem(SESSIONS_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as SessionSummary[]) : []
  } catch {
    return []
  }
}

export function saveSession(summary: SessionSummary): SessionSummary[] {
  const existing = loadSessions()
  const updated = [summary, ...existing.filter((s) => s.id !== summary.id)].slice(
    0,
    50
  )
  try {
    window.localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(updated))
  } catch {
    // Ignore quota errors
  }
  return updated
}

export function deleteSession(id: string): SessionSummary[] {
  const updated = loadSessions().filter((s) => s.id !== id)
  try {
    window.localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(updated))
  } catch {
    // Ignore storage errors
  }
  return updated
}

export function clearSessions(): SessionSummary[] {
  try {
    window.localStorage.removeItem(SESSIONS_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
  return []
}

export function loadSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    const parsed = JSON.parse(raw) as Partial<AppSettings>
    return { ...DEFAULT_SETTINGS, ...parsed }
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Ignore storage errors
  }
}

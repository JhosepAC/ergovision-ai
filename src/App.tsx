import { useCallback, useEffect, useRef, useState } from 'react'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { SessionSummaryModal } from '@/components/posture/SessionSummaryModal'
import { useCamera } from '@/hooks/useCamera'
import { usePoseDetection } from '@/hooks/usePoseDetection'
import { usePostureAnalysis } from '@/hooks/usePostureAnalysis'
import { Analysis } from '@/pages/Analysis'
import { Dashboard } from '@/pages/Dashboard'
import { History } from '@/pages/History'
import { Settings } from '@/pages/Settings'
import type {
  AppSettings,
  NavSection,
  SessionSummary,
} from '@/types/posture'
import {
  clearSessions,
  deleteSession,
  loadSessions,
  loadSettings,
  saveSession,
  saveSettings,
} from '@/utils/storage'

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings())
  const [sessions, setSessions] = useState<SessionSummary[]>(() => loadSessions())
  const [completedSummary, setCompletedSummary] =
    useState<SessionSummary | null>(null)
  const [calibrationNotice, setCalibrationNotice] = useState<string | null>(
    null
  )
  const [dismissedMilestone, setDismissedMilestone] = useState(0)

  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  // Sync theme class on document root
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark')
  }, [settings.theme])

  const camera = useCamera({ initialDeviceId: settings.selectedDeviceId })

  const posture = usePostureAnalysis({
    cameraStatus: camera.status,
    sensitivity: settings.sensitivity,
    soundEnabled: settings.soundEnabled,
  })

  const pose = usePoseDetection({
    videoRef: camera.videoRef,
    canvasRef,
    cameraStatus: camera.status,
    postureStatus: posture.analysis.status,
    onLandmarks: posture.handleLandmarks,
  })

  const intervalSecs = settings.reminderIntervalMinutes * 60
  const currentMilestone =
    settings.remindersEnabled &&
    camera.status === 'active' &&
    posture.monitoringSeconds >= intervalSecs
      ? Math.floor(posture.monitoringSeconds / intervalSecs)
      : 0
  const reminderBanner =
    currentMilestone > 0 && dismissedMilestone !== currentMilestone
      ? `Llevas ${currentMilestone * settings.reminderIntervalMinutes} min monitoreando. Tómate 30 segundos para estirar hombros y cuello.`
      : null

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch }
      saveSettings(next)
      return next
    })
  }, [])

  const handleCalibrate = useCallback(() => {
    const ok = posture.calibrate()
    setCalibrationNotice(
      ok
        ? 'Referencia postural capturada'
        : 'Colócate frente a la cámara para calibrar'
    )
    window.setTimeout(() => setCalibrationNotice(null), 3500)
  }, [posture])

  const handleFinishSession = useCallback(() => {
    camera.stopCamera()
    const summary = posture.buildSessionSummary()
    if (summary) {
      const updated = saveSession(summary)
      setSessions(updated)
      setCompletedSummary(summary)
    }
    posture.resetSession()
    setDismissedMilestone(0)
  }, [camera, posture])

  const handleDeleteSession = useCallback((id: string) => {
    setSessions(deleteSession(id))
  }, [])

  const handleClearHistory = useCallback(() => {
    setSessions(clearSessions())
  }, [])

  const isCameraActive =
    camera.status === 'active' || camera.status === 'paused'

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)]">
      <Sidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        isCameraActive={isCameraActive}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeSection={activeSection}
          cameraStatus={camera.status}
          theme={settings.theme}
          onToggleTheme={() =>
            updateSettings({
              theme: settings.theme === 'dark' ? 'light' : 'dark',
            })
          }
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onGoToAnalysis={() => setActiveSection('analysis')}
        />

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="mx-auto max-w-7xl space-y-4">
            {reminderBanner && (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-4 py-2.5 text-xs text-[var(--text-primary)]">
                <span>{reminderBanner}</span>
                <button
                  type="button"
                  onClick={() => setDismissedMilestone(currentMilestone)}
                  className="font-medium text-[#22D3EE] hover:underline cursor-pointer"
                >
                  Entendido
                </button>
              </div>
            )}

            {activeSection === 'dashboard' && (
              <Dashboard
                cameraStatus={camera.status}
                currentPosture={posture.analysis.status}
                monitoringSeconds={posture.monitoringSeconds}
                goodSeconds={posture.goodSeconds}
                warningSeconds={posture.warningSeconds}
                poorSeconds={posture.poorSeconds}
                warningCount={posture.warningCount}
                timeline={posture.timeline}
                recommendations={posture.recommendations}
                sessions={sessions}
                onStartAnalysis={() => setActiveSection('analysis')}
              />
            )}

            {activeSection === 'analysis' && (
              <Analysis
                videoRef={camera.videoRef}
                canvasRef={canvasRef}
                cameraStatus={camera.status}
                cameraError={camera.error}
                devices={camera.devices}
                selectedDeviceId={camera.selectedDeviceId}
                isModelReady={pose.isModelReady}
                modelError={pose.modelError}
                analysis={posture.analysis}
                isCalibrated={posture.isCalibrated}
                calibrationNotice={calibrationNotice}
                monitoringSeconds={posture.monitoringSeconds}
                timeline={posture.timeline}
                recommendations={posture.recommendations}
                onStartCamera={() => void camera.startCamera()}
                onPauseCamera={camera.pauseAnalysis}
                onResumeCamera={camera.resumeAnalysis}
                onFinishSession={handleFinishSession}
                onSelectDevice={(id) => {
                  updateSettings({ selectedDeviceId: id })
                  void camera.selectDevice(id)
                }}
                onCalibrate={handleCalibrate}
              />
            )}

            {activeSection === 'history' && (
              <History
                sessions={sessions}
                onDeleteSession={handleDeleteSession}
                onClearHistory={handleClearHistory}
                onStartAnalysis={() => setActiveSection('analysis')}
              />
            )}

            {activeSection === 'settings' && (
              <Settings
                settings={settings}
                devices={camera.devices}
                sessionsCount={sessions.length}
                onUpdateSettings={updateSettings}
                onSelectDevice={(id) => void camera.selectDevice(id)}
                onClearHistory={handleClearHistory}
              />
            )}
          </div>
        </main>
      </div>

      {completedSummary && (
        <SessionSummaryModal
          summary={completedSummary}
          onClose={() => setCompletedSummary(null)}
          onViewHistory={() => {
            setCompletedSummary(null)
            setActiveSection('history')
          }}
        />
      )}
    </div>
  )
}

export default App

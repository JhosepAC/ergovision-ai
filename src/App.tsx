import { useState } from 'react'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { Dashboard } from '@/pages/Dashboard'
import type {
  CameraStatus,
  NavSection,
  PostureStatus,
  Recommendation,
  SessionSummary,
  SessionTimelinePoint,
  ThemeMode,
} from '@/types/posture'

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [theme, setTheme] = useState<ThemeMode>('dark')

  // Placeholder state until camera, pose detection, and history hooks are wired
  const cameraStatus: CameraStatus = 'idle'
  const currentPosture: PostureStatus = 'UNKNOWN'
  const sessions: SessionSummary[] = []
  const timeline: SessionTimelinePoint[] = []
  const recommendations: Recommendation[] = []

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark'
      document.documentElement.classList.toggle('dark', next === 'dark')
      return next
    })
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)]">
      <Sidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        isCameraActive={false}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeSection={activeSection}
          cameraStatus={cameraStatus}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onGoToAnalysis={() => setActiveSection('analysis')}
        />

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="mx-auto max-w-7xl">
            {activeSection === 'dashboard' && (
              <Dashboard
                cameraStatus={cameraStatus}
                currentPosture={currentPosture}
                monitoringSeconds={0}
                goodSeconds={0}
                warningSeconds={0}
                poorSeconds={0}
                warningCount={0}
                timeline={timeline}
                recommendations={recommendations}
                sessions={sessions}
                onStartAnalysis={() => setActiveSection('analysis')}
              />
            )}
            {activeSection !== 'dashboard' && (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Vista en construcción: {activeSection}
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

export default App

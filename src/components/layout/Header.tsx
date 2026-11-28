import { Camera, Menu, Moon, Sun } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import type { CameraStatus, NavSection, ThemeMode } from '@/types/posture'

interface HeaderProps {
  activeSection: NavSection
  cameraStatus: CameraStatus
  theme: ThemeMode
  onToggleTheme: () => void
  onOpenMobileMenu: () => void
  onGoToAnalysis: () => void
}

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  analysis: 'Análisis en vivo',
  history: 'Historial de sesiones',
  settings: 'Configuración',
}

export function Header({
  activeSection,
  cameraStatus,
  theme,
  onToggleTheme,
  onOpenMobileMenu,
  onGoToAnalysis,
}: HeaderProps) {
  const isCamOn = cameraStatus === 'active' || cameraStatus === 'paused'

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 px-4 backdrop-blur-sm lg:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] lg:hidden"
          aria-label="Abrir menú"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
          {SECTION_TITLES[activeSection]}
        </h1>
      </div>

      <div className="flex items-center gap-2.5">
        {isCamOn ? (
          <Badge
            variant={cameraStatus === 'active' ? 'success' : 'warning'}
            className="hidden sm:inline-flex"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                cameraStatus === 'active'
                  ? 'bg-[#10B981] animate-pulse'
                  : 'bg-[#F59E0B]'
              }`}
            />
            {cameraStatus === 'active' ? 'Cámara activa' : 'Análisis en pausa'}
          </Badge>
        ) : (
          <Badge variant="muted" className="hidden sm:inline-flex">
            <Camera className="h-3 w-3" />
            Cámara inactiva
          </Badge>
        )}

        {activeSection !== 'analysis' && (
          <Button size="sm" onClick={onGoToAnalysis}>
            {isCamOn ? 'Ver análisis' : 'Iniciar monitoreo'}
          </Button>
        )}

        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleTheme}
          aria-label={
            theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
          }
          title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </Button>
      </div>
    </header>
  )
}

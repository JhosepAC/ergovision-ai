import { Moon, Sun } from 'lucide-react'
import { Logo } from '@/components/layout/Logo'
import type { CameraStatus, ThemeMode } from '@/types/posture'

interface HeaderProps {
  cameraStatus: CameraStatus
  theme: ThemeMode
  onToggleTheme: () => void
}

export function Header({ cameraStatus, theme, onToggleTheme }: HeaderProps) {
  const isCamOn = cameraStatus === 'active' || cameraStatus === 'paused'

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-[var(--border)] bg-[var(--ground)] px-4 lg:px-8">
      <div className="flex items-center gap-3">
        <Logo showWordmark />
        <span className="hidden text-xs text-[var(--muted)] sm:inline">
          / Monitor local en navegador
        </span>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              cameraStatus === 'active'
                ? 'bg-[var(--positive)] status-dot-active'
                : cameraStatus === 'paused'
                  ? 'bg-[var(--warning)]'
                  : cameraStatus === 'error'
                    ? 'bg-[var(--negative)]'
                    : 'bg-[var(--muted)]'
            }`}
          />
          <span>
            {cameraStatus === 'active'
              ? 'Cámara activa'
              : cameraStatus === 'paused'
                ? 'En pausa'
                : cameraStatus === 'error'
                  ? 'Error de cámara'
                  : isCamOn
                    ? 'Conectando'
                    : 'Cámara en espera'}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={
            theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
          }
          className="flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--muted)] hover:bg-[var(--raised)] hover:text-[var(--text)] lg:hidden cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
      </div>
    </header>
  )
}

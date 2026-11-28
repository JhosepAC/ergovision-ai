import {
  Activity,
  History,
  LayoutDashboard,
  Moon,
  Settings,
  ShieldCheck,
  Sun,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { NavSection, ThemeMode } from '@/types/posture'
import { Logo } from './Logo'

interface SidebarProps {
  activeSection: NavSection
  onNavigate: (section: NavSection) => void
  isCameraActive: boolean
  theme: ThemeMode
  onToggleTheme: () => void
}

const NAV_ITEMS: Array<{
  id: NavSection
  label: string
  shortLabel: string
  icon: typeof LayoutDashboard
}> = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Inicio',
    icon: LayoutDashboard,
  },
  {
    id: 'analysis',
    label: 'Análisis en vivo',
    shortLabel: 'Monitor',
    icon: Activity,
  },
  { id: 'history', label: 'Historial', shortLabel: 'Historial', icon: History },
  {
    id: 'settings',
    label: 'Configuración',
    shortLabel: 'Ajustes',
    icon: Settings,
  },
]

export function Sidebar({
  activeSection,
  onNavigate,
  isCameraActive,
  theme,
  onToggleTheme,
}: SidebarProps) {
  return (
    <>
      {/* Desktop unlabelled 56px icon rail */}
      <aside
        className="hidden lg:flex lg:w-[56px] lg:shrink-0 lg:flex-col lg:items-center lg:border-r lg:border-[var(--border)] lg:bg-[var(--ground)] lg:py-3"
        aria-label="Navegación principal"
      >
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex h-9 w-9 items-center justify-center rounded-[6px] text-[var(--text)] hover:bg-[var(--raised)] cursor-pointer"
          aria-label="ErgoVision AI — Ir al Dashboard"
          title="ErgoVision AI"
        >
          <Logo />
        </button>

        <div className="my-3 h-px w-5 bg-[var(--border)]" />

        <nav className="flex flex-1 flex-col items-center gap-1.5 w-full">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeSection === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                title={item.label}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'relative flex h-[40px] w-full items-center justify-center transition-colors cursor-pointer',
                  isActive
                    ? 'text-[var(--text)]'
                    : 'text-[var(--muted)] hover:text-[var(--text)]'
                )}
              >
                {/* 1px accent line on rail edge */}
                {isActive && (
                  <span
                    className="absolute left-0 top-2.5 bottom-2.5 w-[2px] bg-[var(--accent)]"
                    aria-hidden="true"
                  />
                )}
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
                {item.id === 'analysis' && isCameraActive && (
                  <span
                    className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[var(--positive)]"
                    title="Cámara activa"
                  />
                )}
              </button>
            )
          })}
        </nav>

        <div className="my-3 h-px w-5 bg-[var(--border)]" />

        <div className="flex flex-col items-center gap-2">
          <span
            title="Procesamiento 100% local en el navegador"
            aria-label="Privacidad local"
            className="flex h-8 w-8 items-center justify-center text-[var(--muted)]"
          >
            <ShieldCheck className="h-4 w-4" strokeWidth={1.6} />
          </span>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
            }
            title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
            className="flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--muted)] hover:bg-[var(--raised)] hover:text-[var(--text)] cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" strokeWidth={1.6} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.6} />
            )}
          </button>
        </div>
      </aside>

      {/* Phone bottom navigation bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex h-14 items-center justify-around border-t border-[var(--border)] bg-[var(--surface)] lg:hidden"
        aria-label="Navegación móvil"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = activeSection === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={cn(
                'relative flex h-full flex-1 flex-col items-center justify-center gap-0.5 text-[11px] cursor-pointer',
                isActive ? 'text-[var(--text)] font-medium' : 'text-[var(--muted)]'
              )}
            >
              {isActive && (
                <span
                  className="absolute top-0 left-4 right-4 h-[1px] bg-[var(--accent)]"
                  aria-hidden="true"
                />
              )}
              <Icon className="h-4 w-4" strokeWidth={1.6} />
              <span>{item.shortLabel}</span>
            </button>
          )
        })}
      </nav>
    </>
  )
}

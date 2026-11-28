import {
  Activity,
  History,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { NavSection } from '@/types/posture'
import { Logo } from './Logo'

interface SidebarProps {
  activeSection: NavSection
  onNavigate: (section: NavSection) => void
  isOpenMobile: boolean
  onCloseMobile: () => void
  isCameraActive: boolean
}

const NAV_ITEMS: Array<{
  id: NavSection
  label: string
  icon: typeof LayoutDashboard
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'analysis', label: 'Análisis en vivo', icon: Activity },
  { id: 'history', label: 'Historial', icon: History },
  { id: 'settings', label: 'Configuración', icon: Settings },
]

export function Sidebar({
  activeSection,
  onNavigate,
  isOpenMobile,
  onCloseMobile,
  isCameraActive,
}: SidebarProps) {
  return (
    <>
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-transform duration-200 lg:static lg:translate-x-0',
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-[var(--border-subtle)] px-4">
          <Logo />
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] lg:hidden"
            aria-label="Cerrar menú"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeSection === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id)
                  onCloseMobile()
                }}
                className={cn(
                  'flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer',
                  isActive
                    ? 'bg-[#6366F1]/15 text-[#818CF8] border border-[#6366F1]/25'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)] border border-transparent'
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'analysis' && isCameraActive && (
                  <span
                    className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse"
                    title="Cámara activa"
                  />
                )}
              </button>
            )
          })}
        </nav>

        <div className="border-t border-[var(--border-subtle)] p-3">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
              <ShieldCheck className="h-4 w-4 text-[#22D3EE]" />
              <span>Privacidad local</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
              El video se procesa en tu navegador. Ninguna imagen sale de tu equipo.
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}

import {
  Bell,
  Camera,
  Palette,
  ShieldCheck,
  Sliders,
  Trash2,
  Volume2,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card'
import { Switch } from '@/components/ui/Switch'
import type { CameraDeviceInfo } from '@/services/camera/CameraService'
import type {
  AppSettings,
  DetectionSensitivity,
  ThemeMode,
} from '@/types/posture'

interface SettingsProps {
  settings: AppSettings
  devices: CameraDeviceInfo[]
  sessionsCount: number
  onUpdateSettings: (patch: Partial<AppSettings>) => void
  onSelectDevice: (deviceId: string) => void
  onClearHistory: () => void
}

const SENSITIVITY_OPTIONS: Array<{
  value: DetectionSensitivity
  label: string
  description: string
}> = [
  {
    value: 'low',
    label: 'Baja',
    description: 'Mayor tolerancia antes de emitir advertencias.',
  },
  {
    value: 'medium',
    label: 'Media',
    description: 'Equilibrio recomendado para trabajo diario.',
  },
  {
    value: 'high',
    label: 'Alta',
    description: 'Detecta desviaciones leves con mayor rapidez.',
  },
]

export function Settings({
  settings,
  devices,
  sessionsCount,
  onUpdateSettings,
  onSelectDevice,
  onClearHistory,
}: SettingsProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Camera & Sensitivity */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-[#22D3EE]" />
            <CardTitle>Cámara y detección</CardTitle>
          </div>
          <CardDescription>
            Configura el dispositivo de entrada y la sensibilidad del análisis postural
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <label
                htmlFor="settings-camera-select"
                className="text-sm font-medium text-[var(--text-primary)]"
              >
                Cámara predeterminada
              </label>
              <p className="text-xs text-[var(--text-secondary)]">
                Dispositivo utilizado al iniciar el monitoreo
              </p>
            </div>
            <select
              id="settings-camera-select"
              value={settings.selectedDeviceId}
              onChange={(e) => {
                onUpdateSettings({ selectedDeviceId: e.target.value })
                onSelectDevice(e.target.value)
              }}
              className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
            >
              {devices.length === 0 ? (
                <option value="">Cámara predeterminada del navegador</option>
              ) : (
                devices.map((d) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-4">
            <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
              <Sliders className="h-4 w-4 text-[#6366F1]" />
              Sensibilidad de detección
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
              {SENSITIVITY_OPTIONS.map((opt) => {
                const active = settings.sensitivity === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdateSettings({ sensitivity: opt.value })}
                    className={`rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#6366F1] bg-[#6366F1]/15'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 hover:bg-[var(--bg-surface-elevated)]'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      {opt.label}
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-[var(--text-secondary)]">
                      {opt.description}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audio & Reminders */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#F59E0B]" />
            <CardTitle>Alertas y recordatorios</CardTitle>
          </div>
          <CardDescription>
            Personaliza avisos sonoros y pausas activas durante tu jornada
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-start gap-2.5">
              <Volume2 className="mt-0.5 h-4 w-4 text-[var(--text-secondary)]" />
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Sonidos de advertencia
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Emite un tono sutil cuando pasas de postura adecuada a advertencia
                </p>
              </div>
            </div>
            <Switch
              checked={settings.soundEnabled}
              onCheckedChange={(checked) =>
                onUpdateSettings({ soundEnabled: checked })
              }
              ariaLabel="Activar sonidos de advertencia"
            />
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                Recordatorios de pausa activa
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Muestra un aviso periódico para estirar y descansar la vista
              </p>
            </div>
            <Switch
              checked={settings.remindersEnabled}
              onCheckedChange={(checked) =>
                onUpdateSettings({ remindersEnabled: checked })
              }
              ariaLabel="Activar recordatorios de pausa"
            />
          </div>

          {settings.remindersEnabled && (
            <div className="flex items-center justify-between gap-4 pl-1">
              <label
                htmlFor="reminder-interval"
                className="text-xs text-[var(--text-secondary)]"
              >
                Intervalo de recordatorio
              </label>
              <select
                id="reminder-interval"
                value={settings.reminderIntervalMinutes}
                onChange={(e) =>
                  onUpdateSettings({
                    reminderIntervalMinutes: Number(e.target.value),
                  })
                }
                className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 text-xs text-[var(--text-primary)]"
              >
                <option value={15}>Cada 15 minutos</option>
                <option value={30}>Cada 30 minutos</option>
                <option value={45}>Cada 45 minutos</option>
                <option value={60}>Cada 60 minutos</option>
              </select>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Appearance & Data */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-[#6366F1]" />
            <CardTitle>Apariencia y datos locales</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                Tema visual
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Modo oscuro por defecto o modo claro opcional
              </p>
            </div>
            <div className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-0.5">
              {(['dark', 'light'] as ThemeMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onUpdateSettings({ theme: mode })}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    settings.theme === mode
                      ? 'bg-[#6366F1] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {mode === 'dark' ? 'Oscuro' : 'Claro'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                Eliminar historial local
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {sessionsCount === 0
                  ? 'No hay sesiones guardadas actualmente'
                  : `Tienes ${sessionsCount} sesión(es) resumida(s) en LocalStorage`}
              </p>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={onClearHistory}
              disabled={sessionsCount === 0}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Eliminar historial
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Privacy card */}
      <Card>
        <CardContent className="flex items-start gap-3 p-5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#22D3EE]" />
          <div className="space-y-1">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Garantía de privacidad en el navegador
            </p>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              ErgoVision AI analiza tu postura localmente mediante MediaPipe Tasks Vision. No se envía video a servidores externos, no se guardan imágenes ni capturas y no existe reconocimiento de identidad. Puedes detener la cámara en cualquier momento.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

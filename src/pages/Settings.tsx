import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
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
}> = [
  { value: 'low', label: 'Baja' },
  { value: 'medium', label: 'Media' },
  { value: 'high', label: 'Alta' },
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
    <div className="mx-auto max-w-[1152px] space-y-6">
      <div>
        <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-[var(--text)] leading-tight">
          Configuración
        </h1>
        <p className="mt-1 text-[14px] text-[var(--muted)]">
          Preferencias locales guardadas en el navegador. Los cambios se aplican de inmediato.
        </p>
      </div>

      {/* Section 1: Camera & sensitivity */}
      <div className="grid gap-6 border-t border-[var(--border)] pt-6 lg:grid-cols-[380px_1fr]">
        <div>
          <h2 className="text-[16px] font-semibold text-[var(--text)]">
            Cámara y detección
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
            Elige el dispositivo de entrada y ajusta qué tan estricto es el umbral de desviación postural.
          </p>
        </div>

        <Card className="space-y-5 p-5">
          <div>
            <label
              htmlFor="settings-camera-select"
              className="block text-[13px] font-medium text-[var(--text)]"
            >
              Cámara predeterminada
            </label>
            <select
              id="settings-camera-select"
              value={settings.selectedDeviceId}
              onChange={(e) => {
                onUpdateSettings({ selectedDeviceId: e.target.value })
                onSelectDevice(e.target.value)
              }}
              className="mt-2 h-[38px] w-full rounded-[6px] border border-[var(--control)] bg-[var(--ground)] px-3 text-[13px] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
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

          <div className="border-t border-[var(--rule)] pt-4">
            <p className="text-[13px] font-medium text-[var(--text)]">
              Sensibilidad del análisis
            </p>
            <div className="mt-2.5 flex items-center gap-6 border-b border-[var(--border)]">
              {SENSITIVITY_OPTIONS.map((opt) => {
                const active = settings.sensitivity === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdateSettings({ sensitivity: opt.value })}
                    className={`relative pb-2.5 text-[13px] transition-colors cursor-pointer ${
                      active
                        ? 'font-medium text-[var(--text)]'
                        : 'text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {opt.label}
                    {active && (
                      <span
                        className="absolute inset-x-0 bottom-0 h-[1px] bg-[var(--accent)]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </Card>
      </div>

      {/* Section 2: Alerts & reminders */}
      <div className="grid gap-6 border-t border-[var(--border)] pt-6 lg:grid-cols-[380px_1fr]">
        <div>
          <h2 className="text-[16px] font-semibold text-[var(--text)]">
            Alertas y pausas
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
            Controla los avisos sonoros y la frecuencia de recordatorios de pausa activa.
          </p>
        </div>

        <Card className="divide-y divide-[var(--rule)] p-0 overflow-hidden">
          <div className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="text-[13px] font-medium text-[var(--text)]">
                Sonidos de advertencia
              </p>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                Tono sutil al pasar de postura adecuada a advertencia o deficiente
              </p>
            </div>
            <Switch
              checked={settings.soundEnabled}
              onCheckedChange={(checked) =>
                onUpdateSettings({ soundEnabled: checked })
              }
              ariaLabel="Activar sonidos de advertencia"
            />
          </div>

          <div className="space-y-4 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[13px] font-medium text-[var(--text)]">
                  Recordatorios de pausa activa
                </p>
                <p className="mt-0.5 text-xs text-[var(--muted)]">
                  Aviso periódico durante sesiones activas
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
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="reminder-interval"
                  className="text-xs text-[var(--muted)]"
                >
                  Intervalo
                </label>
                <select
                  id="reminder-interval"
                  value={settings.reminderIntervalMinutes}
                  onChange={(e) =>
                    onUpdateSettings({
                      reminderIntervalMinutes: Number(e.target.value),
                    })
                  }
                  className="h-[34px] rounded-[6px] border border-[var(--control)] bg-[var(--ground)] px-3 text-xs text-[var(--text)]"
                >
                  <option value={15}>Cada 15 minutos</option>
                  <option value={30}>Cada 30 minutos</option>
                  <option value={45}>Cada 45 minutos</option>
                  <option value={60}>Cada 60 minutos</option>
                </select>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Section 3: Theme, privacy & destructive action */}
      <div className="grid gap-6 border-t border-[var(--border)] pt-6 lg:grid-cols-[380px_1fr]">
        <div>
          <h2 className="text-[16px] font-semibold text-[var(--text)]">
            Apariencia y datos
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
            Todo el análisis ocurre localmente en tu navegador. Ninguna imagen se envía o almacena.
          </p>
        </div>

        <Card className="divide-y divide-[var(--rule)] p-0 overflow-hidden">
          <div className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="text-[13px] font-medium text-[var(--text)]">
                Tema visual
              </p>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                Modo oscuro por defecto o claro opcional
              </p>
            </div>
            <div className="flex items-center gap-5 border-b border-[var(--border)]">
              {(['dark', 'light'] as ThemeMode[]).map((mode) => {
                const active = settings.theme === mode
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onUpdateSettings({ theme: mode })}
                    className={`relative pb-2 text-[13px] transition-colors cursor-pointer ${
                      active
                        ? 'font-medium text-[var(--text)]'
                        : 'text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {mode === 'dark' ? 'Oscuro' : 'Claro'}
                    {active && (
                      <span
                        className="absolute inset-x-0 bottom-0 h-[1px] bg-[var(--accent)]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="text-[13px] font-medium text-[var(--text)]">
                Eliminar historial local
              </p>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                {sessionsCount === 0
                  ? 'No hay sesiones almacenadas actualmente'
                  : `${sessionsCount} sesión(es) guardada(s) en LocalStorage`}
              </p>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={onClearHistory}
              disabled={sessionsCount === 0}
            >
              Eliminar historial
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}

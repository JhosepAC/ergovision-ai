import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { SessionSummary } from '@/types/posture'

interface MonitoringTimeChartProps {
  sessions: SessionSummary[]
}

export function MonitoringTimeChart({ sessions }: MonitoringTimeChartProps) {
  if (sessions.length === 0) {
    return (
      <div className="flex h-52 flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border-subtle)] text-center px-4">
        <p className="text-sm font-medium text-[var(--text-primary)]">
          Aún no hay sesiones guardadas
        </p>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Al finalizar una sesión, su duración y porcentaje saludable aparecerán aquí.
        </p>
      </div>
    )
  }

  const recent = [...sessions]
    .slice(0, 7)
    .reverse()
    .map((s, idx) => ({
      label: new Date(s.startedAt).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'short',
      }) || `S${idx + 1}`,
      minutes: Math.max(1, Math.round(s.durationSeconds / 60)),
      goodPct: s.goodPercentage,
    }))

  return (
    <div className="h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={recent} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(148,163,184,0.12)"
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#9CA3AF' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#9CA3AF' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#111827',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
              fontSize: '12px',
              color: '#F9FAFB',
            }}
            formatter={(value) => [`${value} min`, 'Monitoreo']}
          />
          <Bar
            dataKey="minutes"
            fill="#22D3EE"
            radius={[6, 6, 0, 0]}
            maxBarSize={36}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

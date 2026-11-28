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
    // Placeholder bars at different heights
    const placeholderHeights = [30, 55, 40, 70, 45, 60, 35]
    return (
      <div className="flex h-[180px] flex-col justify-end gap-0 px-2 pb-5">
        <div className="flex items-end gap-2 h-[130px]">
          {placeholderHeights.map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-sm bg-[var(--raised)]"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
        <p className="mt-3 text-[11px] text-[var(--muted)] text-center">
          Las sesiones finalizadas aparecerán aquí en minutos.
        </p>
      </div>
    )
  }

  const recent = [...sessions]
    .slice(0, 7)
    .reverse()
    .map((s, idx) => ({
      label:
        new Date(s.startedAt).toLocaleDateString('es-ES', {
          day: '2-digit',
          month: 'short',
        }) || `S${idx + 1}`,
      minutes: Math.max(1, Math.round(s.durationSeconds / 60)),
    }))

  return (
    <div className="h-[180px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={recent} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
          <CartesianGrid
            stroke="var(--grid)"
            strokeWidth={1}
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#8a8c92' }}
            axisLine={{ stroke: 'var(--grid)', strokeWidth: 1 }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: '#8a8c92' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              fontSize: '12px',
              color: 'var(--text)',
            }}
            formatter={(value) => [`${value} min`, 'Monitoreo']}
          />
          <Bar
            dataKey="minutes"
            fill="var(--accent)"
            radius={[0, 0, 0, 0]}
            maxBarSize={28}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

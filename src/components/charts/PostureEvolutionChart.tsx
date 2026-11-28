import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { SessionTimelinePoint } from '@/types/posture'

interface PostureEvolutionChartProps {
  data: SessionTimelinePoint[]
}

export function PostureEvolutionChart({ data }: PostureEvolutionChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-56 flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border-subtle)] text-center px-4">
        <p className="text-sm font-medium text-[var(--text-primary)]">
          Sin datos de evolución aún
        </p>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Inicia una sesión de análisis para visualizar tu estabilidad postural minuto a minuto.
        </p>
      </div>
    )
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="stabilityGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366F1" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#6366F1" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(148,163,184,0.12)"
            vertical={false}
          />
          <XAxis
            dataKey="timeLabel"
            tick={{ fontSize: 11, fill: '#9CA3AF' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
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
            formatter={(value) => [`${value}%`, 'Estabilidad']}
          />
          <Area
            type="monotone"
            dataKey="stabilityScore"
            stroke="#6366F1"
            strokeWidth={2}
            fill="url(#stabilityGrad)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

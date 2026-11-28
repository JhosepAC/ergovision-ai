import {
  CartesianGrid,
  Line,
  LineChart,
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
      <div className="flex h-[218px] flex-col items-center justify-center px-4 text-center">
        {/* Ergonomic baseline SVG illustration */}
        <svg
          width="220"
          height="56"
          viewBox="0 0 220 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="mb-4 opacity-70"
        >
          {/* Baseline horizontal line */}
          <line
            x1="20"
            y1="28"
            x2="200"
            y2="28"
            stroke="var(--border)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Left reference point */}
          <circle cx="20" cy="28" r="4" fill="var(--accent)" />
          {/* Right reference point */}
          <circle cx="200" cy="28" r="4" fill="var(--accent)" />
          {/* Tick marks at quarters */}
          <line x1="80" y1="22" x2="80" y2="34" stroke="var(--border)" strokeWidth="1" strokeLinecap="round" />
          <line x1="140" y1="22" x2="140" y2="34" stroke="var(--border)" strokeWidth="1" strokeLinecap="round" />
        </svg>
        <p className="text-[13px] font-medium text-[var(--text)]">
          Sin datos de evolución registrados
        </p>
        <p className="mt-1 text-xs text-[var(--muted)]">
          Inicia una sesión para trazar la estabilidad postural en tiempo real.
        </p>
      </div>
    )
  }

  return (
    <div className="h-[218px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
          <CartesianGrid
            stroke="var(--grid)"
            strokeWidth={1}
            vertical={false}
          />
          <XAxis
            dataKey="timeLabel"
            tick={{ fontSize: 11, fill: '#8a8c92' }}
            axisLine={{ stroke: 'var(--grid)', strokeWidth: 1 }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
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
            formatter={(value) => [`${value}/100`, 'Estabilidad']}
          />
          <Line
            type="linear"
            dataKey="stabilityScore"
            stroke="var(--accent)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: 'var(--accent)', strokeWidth: 0 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'

interface PostureDistributionChartProps {
  goodSeconds: number
  warningSeconds: number
  poorSeconds: number
}

export function PostureDistributionChart({
  goodSeconds,
  warningSeconds,
  poorSeconds,
}: PostureDistributionChartProps) {
  const total = goodSeconds + warningSeconds + poorSeconds

  if (total === 0) {
    return (
      <div className="flex h-[180px] items-center gap-6 px-2">
        {/* Placeholder donut */}
        <div className="shrink-0">
          <svg width="88" height="88" viewBox="0 0 88 88" fill="none" aria-hidden="true">
            <circle cx="44" cy="44" r="34" stroke="var(--raised)" strokeWidth="12" fill="none" />
            <circle cx="44" cy="44" r="34" stroke="var(--border)" strokeWidth="12" fill="none"
              strokeDasharray="60 154" strokeDashoffset="0" strokeLinecap="butt" />
          </svg>
        </div>
        {/* Legend skeleton */}
        <div className="flex flex-col gap-3 w-full">
          {[
            { label: 'Adecuada', color: '#44a282' },
            { label: 'Moderada', color: '#d9a441' },
            { label: 'Deficiente', color: '#e5566f' },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-[var(--muted)]">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                {item.label}
              </span>
              <span className="font-mono-num text-[var(--muted)]">—</span>
            </div>
          ))}
          <p className="mt-1 text-[11px] text-[var(--muted)] leading-relaxed">
            Inicia una sesión para ver el reparto por estado.
          </p>
        </div>
      </div>
    )
  }

  const rows = [
    { name: 'Adecuada', value: Math.round(goodSeconds), color: '#44a282' },
    { name: 'Moderada', value: Math.round(warningSeconds), color: '#d9a441' },
    { name: 'Deficiente', value: Math.round(poorSeconds), color: '#e5566f' },
  ]
  const activeSlices = rows.filter((d) => d.value > 0)

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="h-[154px] w-[154px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={activeSlices}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={66}
              paddingAngle={2}
              isAnimationActive={false}
            >
              {activeSlices.map((entry) => (
                <Cell key={entry.name} fill={entry.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                fontSize: '12px',
                color: 'var(--text)',
              }}
              formatter={(value) => [`${value}s`, 'Tiempo']}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="w-full divide-y divide-[var(--rule)]">
        {rows.map((item) => {
          const pct = Math.round((item.value / total) * 100)
          return (
            <div
              key={item.name}
              className="flex h-8 items-center justify-between text-xs"
            >
              <span className="flex items-center gap-2 text-[var(--muted)]">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                {item.name}
              </span>
              <span className="font-mono-num text-[var(--text)]">
                {pct}%{' '}
                <span className="text-[var(--muted)]">({item.value}s)</span>
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

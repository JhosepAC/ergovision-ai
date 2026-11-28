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
      <div className="flex h-56 flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border-subtle)] text-center px-4">
        <p className="text-sm font-medium text-[var(--text-primary)]">
          Sin distribución registrada
        </p>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Aquí verás el porcentaje de tiempo en postura adecuada, moderada y deficiente.
        </p>
      </div>
    )
  }

  const data = [
    { name: 'Adecuada', value: Math.round(goodSeconds), color: '#10B981' },
    { name: 'Advertencia', value: Math.round(warningSeconds), color: '#F59E0B' },
    { name: 'Deficiente', value: Math.round(poorSeconds), color: '#EF4444' },
  ].filter((d) => d.value > 0)

  return (
    <div className="flex h-56 flex-col items-center justify-between sm:flex-row">
      <div className="h-44 w-full sm:w-1/2">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={45}
              outerRadius={68}
              paddingAngle={3}
              isAnimationActive={false}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#111827',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                fontSize: '12px',
                color: '#F9FAFB',
              }}
              formatter={(value) => [`${value}s`, 'Tiempo']}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex w-full flex-col gap-2.5 sm:w-1/2 sm:pl-4">
        {data.map((item) => {
          const pct = Math.round((item.value / total) * 100)
          return (
            <div
              key={item.name}
              className="flex items-center justify-between text-xs"
            >
              <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                {item.name}
              </span>
              <span className="font-medium tabular-nums text-[var(--text-primary)]">
                {pct}% ({item.value}s)
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

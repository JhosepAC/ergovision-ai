import type { PostureStatus } from '@/types/posture'

export function formatDuration(totalSeconds: number): string {
  const secs = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(secs / 3600)
  const minutes = Math.floor((secs % 3600) / 60)
  const remSeconds = secs % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(remSeconds)}`
  }
  return `${pad(minutes)}:${pad(remSeconds)}`
}

export const POSTURE_STATUS_META: Record<
  PostureStatus,
  {
    label: string
    badgeVariant: 'success' | 'warning' | 'danger' | 'muted'
    color: string
  }
> = {
  GOOD: { label: 'Adecuada', badgeVariant: 'success', color: '#44a282' },
  WARNING: { label: 'Moderada', badgeVariant: 'warning', color: '#d9a441' },
  POOR: { label: 'Deficiente', badgeVariant: 'danger', color: '#e5566f' },
  UNKNOWN: { label: 'Sin detección', badgeVariant: 'muted', color: '#8a8c92' },
}

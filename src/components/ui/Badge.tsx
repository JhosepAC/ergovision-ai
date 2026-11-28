import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium border transition-colors',
  {
    variants: {
      variant: {
        default:
          'bg-[#6366F1]/15 text-[#818CF8] border-[#6366F1]/30',
        secondary:
          'bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/30',
        success:
          'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
        warning:
          'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30',
        danger:
          'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30',
        muted:
          'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, className }))} {...props} />
  )
}

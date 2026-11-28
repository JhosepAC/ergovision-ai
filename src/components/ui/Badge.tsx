import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex flex-none items-center gap-1.5 whitespace-nowrap rounded-[4px] px-2 py-0.5 text-[12px] font-medium leading-[16px]',
  {
    variants: {
      variant: {
        default:
          'bg-[var(--pill-neutral-bg)] text-[var(--pill-neutral-ink)]',
        secondary:
          'bg-[var(--pill-neutral-bg)] text-[var(--accent)]',
        success:
          'bg-[var(--pill-positive-bg)] text-[var(--pill-positive-ink)]',
        warning:
          'bg-[var(--pill-warning-bg)] text-[var(--pill-warning-ink)]',
        danger:
          'bg-[var(--pill-negative-bg)] text-[var(--pill-negative-ink)]',
        muted:
          'bg-[var(--pill-neutral-bg)] text-[var(--muted)]',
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

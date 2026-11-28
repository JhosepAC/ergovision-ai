import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:pointer-events-none disabled:opacity-45 cursor-pointer',
  {
    variants: {
      variant: {
        default:
          'bg-[var(--primary-bg)] text-[var(--primary-ink)] hover:opacity-90',
        secondary:
          'bg-[var(--raised)] text-[var(--text)] border border-[var(--control)] hover:bg-[var(--border)]',
        outline:
          'border border-[var(--control)] bg-transparent text-[var(--text)] hover:bg-[var(--raised)]',
        ghost:
          'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)]',
        danger:
          'bg-[var(--pill-negative-bg)] text-[var(--pill-negative-ink)] border border-[var(--negative)]/30 hover:opacity-90',
        success:
          'bg-[var(--pill-positive-bg)] text-[var(--pill-positive-ink)] border border-[var(--positive)]/30 hover:opacity-90',
      },
      size: {
        default: 'h-[34px] px-4',
        sm: 'h-[30px] px-3 text-xs',
        lg: 'h-[36px] px-5',
        icon: 'h-[34px] w-[34px]',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
)
Button.displayName = 'Button'

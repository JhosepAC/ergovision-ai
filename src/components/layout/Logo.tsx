import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  showWordmark?: boolean
}

export function Logo({ className, showWordmark = false }: LogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Minimalist ergonomic spine & shoulder horizon */}
        <path
          d="M5.5 17.5C7.6 14 9.7 12.2 12 12.2C14.3 12.2 16.4 14 18.5 17.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path
          d="M12 12.2V19.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        {/* Precision focal node in accent hue */}
        <circle
          cx="12"
          cy="6.75"
          r="2.5"
          stroke="var(--accent)"
          strokeWidth="1.75"
        />
      </svg>
      {showWordmark && (
        <span className="text-[14px] font-semibold tracking-tight text-[var(--text)]">
          ErgoVision AI
        </span>
      )}
    </div>
  )
}

import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  showWordmark?: boolean
}

export function Logo({ className, showWordmark = true }: LogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-[#6366F1]/15 border border-[#6366F1]/30">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Balanced ergonomic spine & shoulder arc */}
          <path
            d="M6 17.5C7.8 14.2 9.8 12.5 12 12.5C14.2 12.5 16.2 14.2 18 17.5"
            stroke="#6366F1"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M12 12.5V19.5"
            stroke="#818CF8"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Head / AI vision node */}
          <circle
            cx="12"
            cy="7"
            r="2.75"
            stroke="#22D3EE"
            strokeWidth="2"
          />
          <circle cx="12" cy="7" r="1" fill="#22D3EE" />
        </svg>
      </div>
      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
            ErgoVision <span className="text-[#22D3EE]">AI</span>
          </span>
          <span className="text-[11px] text-[var(--text-secondary)]">
            Ergonomía local
          </span>
        </div>
      )}
    </div>
  )
}

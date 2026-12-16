import { cn } from '@/lib/utils'

interface BrandMarkProps {
  className?: string
  showLabel?: boolean
  label?: string
}

export function BrandMark({
  className,
  showLabel = true,
  label = 'Nutrition Tracker'
}: BrandMarkProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-black/10 bg-zinc-950 shadow-inner dark:border-white/15 dark:bg-white/[0.06]">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-white">
          {/* Outer semi-circle track */}
          <path
            d="M4 16.5A8 8 0 0 1 20 16.5"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Active progress arc */}
          <path
            d="M4 16.5A8 8 0 0 1 17.5 10.6"
            stroke="#22c55e"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Inner protein accent dot */}
          <circle cx="12" cy="16.5" r="2" fill="#38bdf8" />
        </svg>
      </span>
      {showLabel && (
        <span className="text-sm font-semibold tracking-tight text-white sm:text-base">
          {label}
        </span>
      )}
    </span>
  )
}

'use client'

interface PixelCadenceMeterProps {
  percent: number
  color: string
  blocks?: number
  compact?: boolean
}

export function PixelCadenceMeter({
  percent,
  color,
  blocks = 10,
  compact = false
}: PixelCadenceMeterProps) {
  const filled = Math.min(
    blocks,
    Math.round((Math.min(100, Math.max(0, percent)) / 100) * blocks)
  )

  return (
    <div
      className={compact ? 'mt-2 grid grid-cols-10 gap-1' : 'mt-3 grid grid-cols-10 gap-1'}
      aria-hidden="true">
      {Array.from({ length: blocks }, (_, idx) => {
        const active = idx < filled
        return (
          <span
            key={idx}
            className="h-1.5 rounded-[1px] bg-black/10 transition-colors duration-200 dark:bg-white/[0.09]"
            style={active ? { backgroundColor: color } : undefined}
          />
        )
      })}
    </div>
  )
}

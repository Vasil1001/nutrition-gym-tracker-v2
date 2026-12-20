'use client'

import * as React from 'react'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { cn } from '@/lib/utils'

interface TruncatedTextProps {
  text: string
  subtitle?: string
  className?: string
  side?: 'top' | 'bottom' | 'left' | 'right'
  align?: 'start' | 'center' | 'end'
  renderTrigger?: (props: {
    measureRef: React.RefObject<HTMLElement>
    onCheckTruncation: () => void
  }) => React.ReactElement
}

export function TruncatedText({
  text,
  subtitle,
  className,
  side = 'top',
  align = 'start',
  renderTrigger
}: TruncatedTextProps) {
  const measureRef = React.useRef<HTMLElement>(null)
  const [isTruncated, setIsTruncated] = React.useState(false)
  const [open, setOpen] = React.useState(false)

  const checkTruncation = React.useCallback(() => {
    const el = measureRef.current
    if (!el) {
      setIsTruncated(false)
      return false
    }
    const truncated = el.scrollWidth > el.clientWidth + 1
    setIsTruncated(truncated)
    return truncated
  }, [])

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        const truncated = checkTruncation()
        setOpen(truncated)
      } else {
        setOpen(false)
      }
    },
    [checkTruncation]
  )

  return (
    <HoverCard open={open && isTruncated} onOpenChange={handleOpenChange} openDelay={180} closeDelay={80}>
      <HoverCardTrigger asChild>
        {renderTrigger ? (
          renderTrigger({ measureRef, onCheckTruncation: checkTruncation })
        ) : (
          <span
            ref={measureRef as React.RefObject<HTMLSpanElement>}
            onMouseEnter={checkTruncation}
            onFocus={checkTruncation}
            className={cn('block truncate', className)}>
            {text}
          </span>
        )}
      </HoverCardTrigger>
      <HoverCardContent
        side={side}
        align={align}
        sideOffset={6}
        className="w-auto max-w-[260px] rounded-lg border border-black/10 bg-white px-2.5 py-1.5 text-left shadow-lg dark:border-white/15 dark:bg-[#19191f]">
        <p className="break-words text-xs font-semibold text-foreground">{text}</p>
        {subtitle && <p className="mt-0.5 text-[11px] text-muted-foreground">{subtitle}</p>}
      </HoverCardContent>
    </HoverCard>
  )
}

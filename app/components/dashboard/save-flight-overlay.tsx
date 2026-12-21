'use client'

import { useEffect, useRef } from 'react'
import { Check } from 'lucide-react'

export interface SaveFlightPayload {
  id: number
  calories: number
  protein: number
  carbs: number
  itemCount: number
  /** When set, renders a simple label chip instead of the saved-day summary card. */
  label?: string
  fromRect: { left: number; top: number; width: number; height: number }
  toRect: { left: number; top: number; width: number; height: number }
}

interface SaveFlightOverlayProps {
  payload: SaveFlightPayload | null
  onComplete: () => void
}

export function SaveFlightOverlay({ payload, onComplete }: SaveFlightOverlayProps) {
  const ghostRef = useRef<HTMLDivElement>(null)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useEffect(() => {
    if (!payload) return
    const el = ghostRef.current
    if (!el) return

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches

    if (prefersReducedMotion || typeof el.animate !== 'function') {
      onCompleteRef.current()
      return
    }

    const startX = payload.fromRect.left + payload.fromRect.width / 2
    const startY = payload.fromRect.top + payload.fromRect.height / 2
    const endX = payload.toRect.left + payload.toRect.width / 2
    const endY = Math.min(payload.toRect.top + payload.toRect.height / 2, window.innerHeight - 52)

    const dx = endX - startX
    const dy = endY - startY

    let finished = false
    const done = () => {
      if (finished) return
      finished = true
      onCompleteRef.current()
    }

    const animation = el.animate(
      [
        {
          transform: 'translate3d(-50%, -50%, 0) scale(1)',
          opacity: 0.98
        },
        {
          transform: `translate3d(calc(-50% + ${dx * 0.62}px), calc(-50% + ${dy * 0.48 - 18}px), 0) scale(0.72)`,
          opacity: 0.92,
          offset: 0.55
        },
        {
          transform: `translate3d(calc(-50% + ${dx}px), calc(-50% + ${dy}px), 0) scale(0.32)`,
          opacity: 0
        }
      ],
      {
        duration: 520,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards'
      }
    )

    animation.onfinish = done
    const fallbackTimer = window.setTimeout(done, 620)

    return () => {
      finished = true
      window.clearTimeout(fallbackTimer)
      animation.cancel()
    }
  }, [payload])

  if (!payload) return null

  const startX = payload.fromRect.left + payload.fromRect.width / 2
  const startY = payload.fromRect.top + payload.fromRect.height / 2

  if (payload.label) {
    return (
      <div
        ref={ghostRef}
        aria-hidden="true"
        style={{
          left: `${startX}px`,
          top: `${startY}px`,
          transform: 'translate3d(-50%, -50%, 0)'
        }}
        className="pointer-events-none fixed z-50 whitespace-nowrap rounded-lg border border-[#84E83B]/50 bg-[#19191f]/95 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#84E83B] shadow-2xl backdrop-blur-md">
        {payload.label}
      </div>
    )
  }

  return (
    <div
      ref={ghostRef}
      aria-hidden="true"
      style={{
        left: `${startX}px`,
        top: `${startY}px`,
        transform: 'translate3d(-50%, -50%, 0)'
      }}
      className="pointer-events-none fixed z-50 w-52 rounded-xl border border-emerald-500/40 bg-[#f4f4f5]/95 p-3 shadow-2xl backdrop-blur-md dark:bg-[#2e3039]/95">
      <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
          <Check className="h-3 w-3" />
        </span>
        <span>
          Saved {payload.itemCount} {payload.itemCount === 1 ? 'item' : 'items'}
        </span>
      </div>
      <div className="mt-2 flex items-center gap-3 text-[11px] font-medium tabular-nums text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF9800]" />
          {Math.round(payload.calories)} cal
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2196F3]" />
          {Math.round(payload.protein)}g P
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[#4CAF50]" />
          {Math.round(payload.carbs)}g C
        </span>
      </div>
    </div>
  )
}

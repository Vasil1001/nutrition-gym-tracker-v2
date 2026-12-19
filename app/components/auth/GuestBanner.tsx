'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Sparkles, X } from 'lucide-react'

interface GuestBannerProps {
  userId?: string
}

const GuestBanner: React.FC<GuestBannerProps> = ({ userId }) => {
  const [showQuickStart, setShowQuickStart] = useState(false)
  const storageKey = userId ? `guest_quickstart_dismissed_${userId}` : 'guest_quickstart_dismissed'

  useEffect(() => {
    if (typeof window === 'undefined') return
    setShowQuickStart(localStorage.getItem(storageKey) !== 'true')
  }, [storageKey])

  const handleDismissQuickStart = () => {
    setShowQuickStart(false)
    if (typeof window !== 'undefined') {
      localStorage.setItem(storageKey, 'true')
    }
  }

  return (
    <div className="mb-3 space-y-2">
      <div className="flex flex-col items-center justify-between gap-2 rounded-xl bg-zinc-100 px-4 py-3 text-center text-sm shadow-sm dark:bg-[#2e3039] lg:flex-row lg:text-left">
        <p className="flex items-center justify-center gap-2 text-xs text-zinc-800 dark:text-zinc-200 sm:text-sm lg:justify-start">
          <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-amber-400" />
          <span>
            Live Demo session — pre-loaded with 6 days of sample history &amp; daily goals.
          </span>
        </p>
        <Link
          href="/register"
          className="shrink-0 text-xs font-medium text-emerald-600 transition-colors hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 sm:text-sm">
          Create account to save progress →
        </Link>
      </div>

      {showQuickStart && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07] px-4 py-2 text-xs text-zinc-700 dark:text-zinc-200">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              Quick start:
            </span>
            <span>
              <strong className="font-semibold">1.</strong> Click foods to log
            </span>
            <span className="text-muted-foreground">→</span>
            <span>
              <strong className="font-semibold">2.</strong> Watch live macros
            </span>
            <span className="text-muted-foreground">→</span>
            <span>
              <strong className="font-semibold">3.</strong> Save Day
            </span>
          </div>
          <button
            type="button"
            onClick={handleDismissQuickStart}
            aria-label="Dismiss quick start hint"
            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}

export default GuestBanner

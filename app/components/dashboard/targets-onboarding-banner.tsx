'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PixelTargetIcon } from '@/app/components/pixel-icons'
import { useTargetsModalStore } from '@/store/useTargetsModalStore'

interface TargetsOnboardingBannerProps {
  userId?: string
  visible: boolean
}

export function TargetsOnboardingBanner({ userId, visible }: TargetsOnboardingBannerProps) {
  const openModal = useTargetsModalStore((state) => state.openModal)
  const [isDismissed, setIsDismissed] = useState(true)
  const storageKey = userId ? `targets_prompt_dismissed_${userId}` : 'targets_prompt_dismissed'

  useEffect(() => {
    if (typeof window === 'undefined') return
    setIsDismissed(localStorage.getItem(storageKey) === 'true')
  }, [storageKey])

  if (!visible || isDismissed) return null

  const handleDismiss = () => {
    setIsDismissed(true)
    if (typeof window !== 'undefined') {
      localStorage.setItem(storageKey, 'true')
    }
  }

  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-500/20 bg-blue-500/[0.07] px-4 py-2.5 text-sm">
      <div className="flex items-center gap-2.5 text-xs text-foreground sm:text-sm">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-500/15">
          <PixelTargetIcon width={15} height={15} className="animate-gram-float" />
        </span>
        <span>
          <strong className="font-medium">Personalize your daily macro targets</strong>{' '}
          <span className="text-muted-foreground">(takes 20s)</span>
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Button type="button" size="sm" onClick={openModal} className="h-8 px-3 text-xs font-semibold">
          Set Targets
        </Button>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss targets onboarding prompt"
          className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

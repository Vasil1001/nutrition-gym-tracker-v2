'use client'

import { useAuth } from '@/app/context/AuthContext'
import { PixelTargetIcon } from '@/app/components/pixel-icons'
import { useUserTargets } from '@/hooks/useUserTargets'
import { useTargetsModalStore } from '@/store/useTargetsModalStore'

/** Navbar CTA shown only to signed-in (non-guest) users who haven't saved targets yet. */
export function NavbarTargetsCta() {
  const { session, user, loading } = useAuth()
  const openModal = useTargetsModalStore((state) => state.openModal)
  const { hasSavedTargets, isLoading } = useUserTargets(session)

  if (loading || isLoading || !user || user.is_anonymous || hasSavedTargets) return null

  return (
    <button
      type="button"
      onClick={openModal}
      data-save-target="targets-cta"
      className="flex flex-1 items-center gap-2 whitespace-nowrap border-l border-black/10 px-3.5 font-mono text-xs font-medium uppercase text-emerald-600 transition-colors hover:bg-black/[0.04] hover:text-emerald-700 dark:border-white/[0.09] dark:text-[#84E83B] dark:hover:bg-white/[0.04] dark:hover:text-[#84E83B]">
      <PixelTargetIcon width={13} height={13} className="animate-gram-twinkle" />
      Set macro targets
    </button>
  )
}

'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils'
import { PixelTargetIcon, PixelUserIcon } from '@/app/components/pixel-icons'
import { useDashboardPrefsStore } from '@/store/useDashboardPrefsStore'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

interface NavbarAccountMenuProps {
  isAuthenticated: boolean
  isAnonymous: boolean
  onOpenTargets: () => void
  onLogout: () => void
}

export function NavbarAccountMenu({
  isAuthenticated,
  isAnonymous,
  onOpenTargets,
  onLogout
}: NavbarAccountMenuProps) {
  const kpiDensity = useDashboardPrefsStore((state) => state.kpiDensity)
  const kpiMeter = useDashboardPrefsStore((state) => state.kpiMeter)
  const setKpiDensity = useDashboardPrefsStore((state) => state.setKpiDensity)
  const setKpiMeter = useDashboardPrefsStore((state) => state.setKpiMeter)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="flex w-9 items-center justify-center text-muted-foreground transition-colors hover:bg-black/[0.03] hover:text-foreground dark:hover:bg-white/[0.04]">
        <PixelUserIcon width={15} height={15} />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-56 rounded-xl border border-hairline bg-surface-inset p-1.5 shadow-xl dark:border-surface">
        <DropdownMenuLabel>{isAnonymous ? 'Guest Session' : 'My Account'}</DropdownMenuLabel>
        <DropdownMenuSeparator className="my-1 bg-black/[0.06] dark:bg-white/[0.06]" />
        {!isAuthenticated ? (
          <>
            <DropdownMenuItem asChild className="rounded-lg focus:bg-surface">
              <Link className="cursor-pointer" href="/login">
                Login
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="rounded-lg focus:bg-surface">
              <Link className="cursor-pointer" href="/register">
                Register
              </Link>
            </DropdownMenuItem>
          </>
        ) : (
          <>
            <DropdownMenuItem
              className="cursor-pointer gap-2 rounded-lg focus:bg-surface"
              onClick={onOpenTargets}>
              <PixelTargetIcon width={14} height={14} />
              Macro &amp; BMI Goals
            </DropdownMenuItem>
            <DropdownMenuSeparator className="my-1 bg-black/[0.06] dark:bg-white/[0.06]" />
            <div className="space-y-1.5 px-2 py-1.5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                KPI Display
              </p>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground">Font</span>
                <div className="inline-flex rounded-md border border-hairline bg-surface p-0.5 dark:bg-[#24262f]">
                  {(['compact', 'large'] as const).map((density) => (
                    <button
                      key={density}
                      type="button"
                      onClick={() => setKpiDensity(density)}
                      className={cn(
                        'rounded px-2 py-0.5 font-mono text-[11px] capitalize transition-colors',
                        kpiDensity === density
                          ? 'bg-emerald-500 font-semibold text-white dark:bg-brand-lime dark:text-[#111318]'
                          : 'text-muted-foreground hover:text-foreground'
                      )}>
                      {density}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground">Progress</span>
                <div className="inline-flex rounded-md border border-hairline bg-surface p-0.5 dark:bg-[#24262f]">
                  {(
                    [
                      { value: 'bar', label: 'Bar' },
                      { value: 'blocks', label: 'Blocks' }
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setKpiMeter(opt.value)}
                      className={cn(
                        'rounded px-2 py-0.5 font-mono text-[11px] transition-colors',
                        kpiMeter === opt.value
                          ? 'bg-emerald-500 font-semibold text-white dark:bg-brand-lime dark:text-[#111318]'
                          : 'text-muted-foreground hover:text-foreground'
                      )}>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <DropdownMenuSeparator className="my-1 bg-black/[0.06] dark:bg-white/[0.06]" />
            <DropdownMenuItem
              className="cursor-pointer rounded-lg focus:bg-surface"
              onClick={onLogout}>
              Logout
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { cn } from '@/lib/utils'
import { Menu } from 'lucide-react'
import {
  PixelDemoIcon,
  PixelMoonIcon,
  PixelSunIcon,
  PixelTargetIcon,
  PixelUserIcon
} from '@/app/components/pixel-icons'
import { useTheme } from 'next-themes'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '../../components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '../../components/ui/sheet'
import { useAuth } from '@/app/context/AuthContext'
import { useQueryClient } from '@tanstack/react-query'
import { clearUserClientState } from '@/lib/clear-user-state'
import { useTargetsModalStore } from '@/store/useTargetsModalStore'
import { useDashboardPrefsStore } from '@/store/useDashboardPrefsStore'
import { BrandMark } from '@/app/components/brand-mark'
import { NavbarTargetsCta } from '@/app/components/dashboard/targets-onboarding-banner'
import { NavbarMomentum } from '@/app/components/navbar-momentum'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

const AUTH_ROUTES = ['/login', '/register', '/forgot-password', '/reset-password']

const APP_NAV_ITEMS = [
  { href: '/', label: 'Today' },
  { href: '/history', label: 'History' },
  { href: '/trends', label: 'Trends' }
] as const

const Navbar = () => {
  const { resolvedTheme, setTheme } = useTheme()
  const pathname = usePathname()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const openTargetsModal = useTargetsModalStore((state) => state.openModal)
  const kpiDensity = useDashboardPrefsStore((state) => state.kpiDensity)
  const kpiMeter = useDashboardPrefsStore((state) => state.kpiMeter)
  const setKpiDensity = useDashboardPrefsStore((state) => state.setKpiDensity)
  const setKpiMeter = useDashboardPrefsStore((state) => state.setKpiMeter)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [pendingHref, setPendingHref] = useState<string | null>(null)

  useEffect(() => {
    void useDashboardPrefsStore.persist.rehydrate()
  }, [])

  useEffect(() => {
    setPendingHref(null)
  }, [pathname])

  if (AUTH_ROUTES.some((route) => pathname === route || pathname?.startsWith(`${route}/`))) {
    return null
  }

  const isAuthenticated = Boolean(user)

  const guestAuthRoutes = isAuthenticated
    ? []
    : [
        { href: '/login', label: 'Login' },
        { href: '/register', label: 'Register' }
      ]

  const isRouteActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname?.startsWith(`${href}/`)

  const handleLogout = async () => {
    setSheetOpen(false)
    const { error } = await supabase.auth.signOut()
    if (error) {
      console.error('Error logging out:', error)
    } else {
      clearUserClientState(queryClient)
      window.location.assign('/')
    }
  }

  return (
    <header className="relative border-b border-black/10 bg-background dark:border-white/[0.09]">
      <div className="mx-auto max-w-7xl px-3 sm:px-4">
        <div
          className={cn(
            'flex min-h-[46px] w-full items-stretch justify-between text-xs',
            isAuthenticated && 'xl:grid xl:grid-cols-4'
          )}>
          {/* Col 1 (exact 25% on xl): Brand | TODAY | HISTORY | TRENDS (right border aligns to 01 | 02) */}
          <div
            className={cn(
              'flex items-stretch',
              isAuthenticated &&
                'xl:min-w-0 xl:justify-between xl:border-r xl:border-black/10 xl:dark:border-white/[0.09]'
            )}>
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger
                aria-label="Open menu"
                className="flex items-center pr-2.5 text-foreground md:hidden">
                <Menu className="h-5 w-5" />
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px] bg-background sm:w-[360px]">
                <nav className="mt-6 flex flex-col gap-3">
                  {isAuthenticated && (
                    <>
                      {APP_NAV_ITEMS.map((item) => {
                        const active = isRouteActive(item.href)
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setSheetOpen(false)}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                              'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                              active
                                ? 'bg-[#f4f4f5] text-foreground dark:bg-[#2e3039]'
                                : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                            )}>
                            {item.label}
                          </Link>
                        )
                      })}
                      <div className="my-1 border-t border-border" />
                      <button
                        type="button"
                        onClick={() => {
                          setSheetOpen(false)
                          openTargetsModal()
                        }}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-foreground transition-colors hover:bg-accent/50">
                        <PixelTargetIcon width={14} height={14} />
                        Macro &amp; BMI Goals
                      </button>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="rounded-lg px-3 py-2 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground">
                        Logout
                      </button>
                    </>
                  )}
                  {guestAuthRoutes.map((route) => (
                    <Link
                      href={route.href}
                      key={route.href}
                      onClick={() => setSheetOpen(false)}
                      className="text-sm font-medium text-foreground hover:text-primary">
                      {route.label}
                    </Link>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>

            <Link
              href="/"
              className="group/brand mr-2 flex shrink-0 items-center pr-1.5 transition-colors xl:mr-0 xl:pr-2">
              <BrandMark label="Gram" labelClassName="text-sm min-[1400px]:text-base" />
            </Link>

            {isAuthenticated && (
              <nav aria-label="Primary navigation" className="hidden items-stretch md:flex">
                {APP_NAV_ITEMS.map((item, idx) => {
                  const active = isRouteActive(item.href)
                  const isPending = pendingHref === item.href && !active
                  const isLast = idx === APP_NAV_ITEMS.length - 1
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => {
                        if (!active) setPendingHref(item.href)
                      }}
                      aria-current={active ? 'page' : undefined}
                      data-save-target={item.href === '/history' ? 'history-nav-link' : undefined}
                      className={cn(
                        'relative flex items-center whitespace-nowrap border-r border-black/10 px-2.5 font-mono text-[11px] uppercase tracking-[0.03em] transition-colors dark:border-white/[0.09] min-[1400px]:text-xs',
                        idx === 0 && 'border-l',
                        isLast && 'xl:border-r-0',
                        active
                          ? 'bg-black/[0.04] font-medium text-foreground dark:bg-white/[0.04]'
                          : isPending
                            ? 'animate-pulse bg-black/[0.07] font-medium text-foreground dark:bg-white/[0.09]'
                            : 'text-muted-foreground hover:bg-black/[0.02] hover:text-foreground dark:hover:bg-white/[0.02]'
                      )}>
                      {item.label}
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-[2px] bg-emerald-500 dark:bg-[#84E83B]"
                        />
                      )}
                    </Link>
                  )
                })}
              </nav>
            )}
          </div>

          {/* Col 2–3 (exact 50% on xl): right border aligns to 03 | 04. Holds Momentum cleanly right-aligned */}
          {isAuthenticated && (
            <div className="hidden min-w-0 items-stretch justify-end md:flex md:flex-1 xl:col-span-2 xl:border-r xl:border-black/10 xl:dark:border-white/[0.09]">
              <NavbarMomentum />
            </div>
          )}

          {/* Col 4 (exact 25% on xl): Demo -> DEMO | Create account | Account & Theme; Regular -> Targets CTA (if unset) | Account & Theme */}
          <div
            className={cn(
              'flex items-stretch justify-end',
              isAuthenticated && 'xl:min-w-0 xl:justify-end'
            )}>
            {guestAuthRoutes.length > 0 && (
              <nav className="hidden items-stretch md:flex">
                {guestAuthRoutes.map((route) => (
                  <Link
                    href={route.href}
                    key={route.href}
                    className={cn(
                      'flex items-center border-l border-black/10 px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-accent/50 dark:border-white/[0.09]',
                      pathname === route.href && 'bg-accent/80'
                    )}>
                    {route.label}
                  </Link>
                ))}
              </nav>
            )}

            {isAuthenticated && !user?.is_anonymous && (
              <div className="flex items-stretch">
                <NavbarTargetsCta />
              </div>
            )}

            {user?.is_anonymous && (
              <div className="hidden items-center justify-center px-1.5 xl:flex">
                <span className="inline-flex items-center gap-1 whitespace-nowrap rounded bg-[#FF9800]/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-orange-600 dark:text-[#FF9800]">
                  <PixelDemoIcon width={10} height={10} className="animate-gram-float" />
                  DEMO
                </span>
              </div>
            )}

            {user?.is_anonymous && (
              <Link
                href="/register"
                className="hidden items-center justify-center whitespace-nowrap border-l border-black/10 px-2 font-mono text-[11px] font-medium uppercase tracking-[0.02em] text-foreground transition-colors hover:bg-black/[0.04] dark:border-white/[0.09] dark:text-zinc-200 dark:hover:bg-white/5 dark:hover:text-white xl:flex xl:flex-1 min-[1400px]:text-xs">
                Create account
              </Link>
            )}

            <div className="flex items-stretch border-l border-black/10 dark:border-white/[0.09]">
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Account menu"
                  className="flex w-9 items-center justify-center text-muted-foreground transition-colors hover:bg-black/[0.03] hover:text-foreground dark:hover:bg-white/[0.04]">
                  <PixelUserIcon width={15} height={15} />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-56 rounded-xl border border-black/10 bg-white p-1.5 shadow-xl dark:border-[#2e3039] dark:bg-[#19191f]">
                  <DropdownMenuLabel>
                    {user?.is_anonymous ? 'Guest Session' : 'My Account'}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="my-1 bg-black/[0.06] dark:bg-white/[0.06]" />
                  {!isAuthenticated ? (
                    <>
                      <DropdownMenuItem
                        asChild
                        className="rounded-lg focus:bg-[#f4f4f5] dark:focus:bg-[#2e3039]">
                        <Link className="cursor-pointer" href="/login">
                          Login
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        asChild
                        className="rounded-lg focus:bg-[#f4f4f5] dark:focus:bg-[#2e3039]">
                        <Link className="cursor-pointer" href="/register">
                          Register
                        </Link>
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem
                        className="cursor-pointer gap-2 rounded-lg focus:bg-[#f4f4f5] dark:focus:bg-[#2e3039]"
                        onClick={openTargetsModal}>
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
                          <div className="inline-flex rounded-md border border-black/10 bg-[#f4f4f5] p-0.5 dark:border-white/10 dark:bg-[#24262f]">
                            {(['compact', 'large'] as const).map((density) => (
                              <button
                                key={density}
                                type="button"
                                onClick={() => setKpiDensity(density)}
                                className={cn(
                                  'rounded px-2 py-0.5 font-mono text-[11px] capitalize transition-colors',
                                  kpiDensity === density
                                    ? 'bg-emerald-500 font-semibold text-white dark:bg-[#84E83B] dark:text-[#111318]'
                                    : 'text-muted-foreground hover:text-foreground'
                                )}>
                                {density}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-muted-foreground">Progress</span>
                          <div className="inline-flex rounded-md border border-black/10 bg-[#f4f4f5] p-0.5 dark:border-white/10 dark:bg-[#24262f]">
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
                                    ? 'bg-emerald-500 font-semibold text-white dark:bg-[#84E83B] dark:text-[#111318]'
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
                        className="cursor-pointer rounded-lg focus:bg-[#f4f4f5] dark:focus:bg-[#2e3039]"
                        onClick={handleLogout}>
                        Logout
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                variant="ghost"
                size="icon"
                aria-label="Toggle Theme"
                className="relative h-auto w-9 rounded-none border-0 border-l border-black/10 text-muted-foreground hover:bg-black/[0.03] hover:text-foreground dark:border-l-white/[0.09] dark:hover:bg-white/[0.04]"
                onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}>
                <PixelSunIcon
                  width={15}
                  height={15}
                  className="rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0"
                />
                <PixelMoonIcon
                  width={15}
                  height={15}
                  className="absolute rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"
                />
                <span className="sr-only">Toggle Theme</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-bleed Compact Mobile Primary Nav Strip */}
      {isAuthenticated && (
        <div className="border-t border-black/10 dark:border-white/[0.09] md:hidden">
          <nav
            aria-label="Mobile navigation"
            className="mx-auto grid max-w-7xl grid-cols-3 gap-1 px-3 py-1.5 sm:px-4">
            {APP_NAV_ITEMS.map((item) => {
              const active = isRouteActive(item.href)
              const isPending = pendingHref === item.href && !active
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    if (!active) setPendingHref(item.href)
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'inline-flex items-center justify-center rounded-lg py-1.5 text-center font-mono text-xs uppercase transition-colors',
                    active
                      ? 'bg-[#f4f4f5] font-semibold text-foreground dark:bg-[#2e3039]'
                      : isPending
                        ? 'animate-pulse bg-[#f4f4f5]/80 font-semibold text-foreground dark:bg-[#2e3039]/80'
                        : 'text-muted-foreground hover:text-foreground'
                  )}>
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>
      )}

      {/* Full-bleed Compact Guest Demo Strip (below xl so row 1 stays spacious and icons stay flush right) */}
      {user?.is_anonymous && (
        <div className="border-t border-black/10 dark:border-white/[0.09] xl:hidden">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-3 py-1.5 font-mono text-xs sm:px-4">
            <span className="inline-flex items-center gap-1.5 rounded bg-[#FF9800]/15 px-2 py-0.5 text-[11px] font-semibold text-orange-600 dark:text-[#FF9800]">
              <PixelDemoIcon width={11} height={11} className="animate-gram-float" />
              DEMO
            </span>
            <span aria-hidden="true" className="text-muted-foreground/40">
              ·
            </span>
            <Link
              href="/register"
              className="font-mono font-medium uppercase text-emerald-600 transition-colors hover:text-emerald-700 dark:text-[#84E83B] dark:hover:opacity-90">
              Create account →
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar

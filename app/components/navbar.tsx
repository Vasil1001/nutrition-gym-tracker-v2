'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { cn } from '@/lib/utils'
import { PixelDemoIcon, PixelMoonIcon, PixelSunIcon } from '@/app/components/pixel-icons'
import { useTheme } from 'next-themes'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/app/context/AuthContext'
import { useQueryClient } from '@tanstack/react-query'
import { clearUserClientState } from '@/lib/clear-user-state'
import { useTargetsModalStore } from '@/store/useTargetsModalStore'
import { useDashboardPrefsStore } from '@/store/useDashboardPrefsStore'
import { BrandMark } from '@/app/components/brand-mark'
import { NavbarTargetsCta } from '@/app/components/dashboard/targets-onboarding-banner'
import { NavbarMomentum } from '@/app/components/navbar-momentum'
import { NavbarAccountMenu } from '@/app/components/navbar-account-menu'
import { NavbarMobileSheet } from '@/app/components/navbar-mobile-sheet'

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
    <header className="relative border-b border-hairline bg-background">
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
              isAuthenticated && 'xl:min-w-0 xl:justify-between xl:border-r xl:border-hairline'
            )}>
            <NavbarMobileSheet
              open={sheetOpen}
              onOpenChange={setSheetOpen}
              isAuthenticated={isAuthenticated}
              appNavItems={APP_NAV_ITEMS}
              guestAuthRoutes={guestAuthRoutes}
              isRouteActive={isRouteActive}
              onOpenTargets={openTargetsModal}
              onLogout={handleLogout}
            />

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
                        'relative flex items-center whitespace-nowrap border-r border-hairline px-2.5 font-mono text-[11px] uppercase tracking-[0.03em] transition-colors min-[1400px]:text-xs',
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
                          className="absolute inset-x-0 bottom-0 h-[2px] bg-emerald-500 dark:bg-brand-lime"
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
            <div className="hidden min-w-0 items-stretch justify-end md:flex md:flex-1 xl:col-span-2 xl:border-r xl:border-hairline">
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
                      'flex items-center border-l border-hairline px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-accent/50',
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
                className="hidden items-center justify-center whitespace-nowrap border-l border-hairline px-2 font-mono text-[11px] font-medium uppercase tracking-[0.02em] text-foreground transition-colors hover:bg-black/[0.04] dark:text-zinc-200 dark:hover:bg-white/5 dark:hover:text-white xl:flex xl:flex-1 min-[1400px]:text-xs">
                Create account
              </Link>
            )}

            <div className="flex items-stretch border-l border-hairline">
              <NavbarAccountMenu
                isAuthenticated={isAuthenticated}
                isAnonymous={Boolean(user?.is_anonymous)}
                onOpenTargets={openTargetsModal}
                onLogout={handleLogout}
              />

              <Button
                variant="ghost"
                size="icon"
                aria-label="Toggle Theme"
                className="relative h-auto w-9 rounded-none border-0 border-l border-hairline text-muted-foreground hover:bg-black/[0.03] hover:text-foreground dark:border-l-white/[0.09] dark:hover:bg-white/[0.04]"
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
        <div className="border-t border-hairline md:hidden">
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
                      ? 'bg-surface font-semibold text-foreground'
                      : isPending
                        ? 'animate-pulse bg-surface/80 font-semibold text-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                  )}>
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>
      )}

      {/* Full-bleed Compact Guest Demo Strip */}
      {user?.is_anonymous && (
        <div className="border-t border-hairline xl:hidden">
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
              className="font-mono font-medium uppercase text-emerald-600 transition-colors hover:text-emerald-700 dark:text-brand-lime dark:hover:opacity-90">
              Create account →
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar

'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { cn } from '@/lib/utils'
import { Menu, Moon, Sun, Target } from 'lucide-react'
import { useTheme } from 'next-themes'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '../../components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '../../components/ui/sheet'
import { useAuth } from '@/app/context/AuthContext'
import { useQueryClient } from '@tanstack/react-query'
import { clearUserClientState } from '@/lib/clear-user-state'
import { useTargetsModalStore } from '@/store/useTargetsModalStore'
import { BrandMark } from '@/app/components/brand-mark'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import User from '../../components/ui/icons/user-round-icon'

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
    <header>
      <div className="mx-auto max-w-7xl px-3 sm:px-4">
        <div className="flex h-14 w-full items-center justify-between gap-2 border-b">
          {/* Mobile Menu + Brand + Desktop App Nav */}
          <div className="flex items-center gap-2.5 sm:gap-4">
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger aria-label="Open menu" className="md:hidden">
                <Menu className="h-5 w-5 text-foreground" />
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
                        <Target className="h-4 w-4 text-muted-foreground" />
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
            <Link href="/" className="flex shrink-0 items-center gap-2.5">
              <BrandMark showLabel={false} />
              <h1 className="whitespace-nowrap text-base font-semibold tracking-tight text-foreground sm:text-lg">
                Nutrition Tracker
              </h1>
            </Link>

            {isAuthenticated && (
              <nav
                aria-label="Primary navigation"
                className="hidden items-center gap-1 rounded-xl bg-black/5 p-1 dark:bg-[#19191f] md:flex">
                {APP_NAV_ITEMS.map((item) => {
                  const active = isRouteActive(item.href)
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      data-save-target={item.href === '/history' ? 'history-nav-link' : undefined}
                      className={cn(
                        'whitespace-nowrap rounded-lg px-3 py-1 text-xs font-medium transition-colors',
                        active
                          ? 'bg-white text-foreground shadow-sm dark:bg-[#2e3039]'
                          : 'text-muted-foreground hover:text-foreground'
                      )}>
                      {item.label}
                    </Link>
                  )
                })}
              </nav>
            )}
          </div>

          {/* Centered Guest Demo Pill (Desktop lg+) */}
          {user?.is_anonymous && (
            <div className="hidden items-center gap-2 rounded-full bg-[#f4f4f5] px-3 py-1 text-xs dark:bg-[#2e3039] lg:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              <span className="text-muted-foreground">Guest account demo</span>
              <span className="text-muted-foreground/40">·</span>
              <Link
                href="/register"
                className="font-medium text-emerald-600 transition-colors hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300">
                Create account →
              </Link>
            </div>
          )}

          {/* Account Controls */}
          <div className="flex items-center justify-end">
            {guestAuthRoutes.length > 0 && (
              <nav className="hidden justify-center space-x-2 md:flex">
                {guestAuthRoutes.map((route) => (
                  <Button asChild variant="ghost" key={route.href}>
                    <Link
                      href={route.href}
                      className={cn(
                        'text-sm font-medium text-foreground transition-colors hover:bg-accent/70',
                        pathname === route.href ? 'bg-accent/80' : 'hover:bg-accent/50'
                      )}>
                      {route.label}
                    </Link>
                  </Button>
                ))}
              </nav>
            )}
            <div className="flex items-center">
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Account menu"
                  className="rounded-lg p-1.5 transition-colors hover:bg-black/5 dark:hover:bg-white/[0.08]">
                  <User />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-48 rounded-xl border border-black/10 bg-white p-1.5 shadow-xl dark:border-[#2e3039] dark:bg-[#19191f]">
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
                        <Target className="h-4 w-4 text-muted-foreground" />
                        Macro &amp; BMI Goals
                      </DropdownMenuItem>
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
                className="ml-2 h-9 w-9 rounded-lg bg-[#f4f4f5] hover:bg-[#f4f4f5]/80 dark:bg-[#2e3039] dark:hover:bg-[#2e3039]/80"
                onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}>
                <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Toggle Theme</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Compact Mobile Primary Nav Strip */}
        {isAuthenticated && (
          <nav
            aria-label="Mobile navigation"
            className="grid grid-cols-3 gap-1 border-b py-1.5 md:hidden">
            {APP_NAV_ITEMS.map((item) => {
              const active = isRouteActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'rounded-lg py-1.5 text-center text-xs font-medium transition-colors',
                    active
                      ? 'bg-[#f4f4f5] text-foreground shadow-sm dark:bg-[#2e3039]'
                      : 'text-muted-foreground hover:text-foreground'
                  )}>
                  {item.label}
                </Link>
              )
            })}
          </nav>
        )}

        {/* Compact Guest Demo Strip (below lg) */}
        {user?.is_anonymous && (
          <div className="flex items-center justify-center gap-2 border-b py-1.5 text-xs lg:hidden">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            <span className="text-muted-foreground">Guest account demo</span>
            <span className="text-muted-foreground/40">·</span>
            <Link
              href="/register"
              className="font-medium text-emerald-600 transition-colors hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300">
              Create account →
            </Link>
          </div>
        )}
      </div>
    </header>
  )
}

export default Navbar

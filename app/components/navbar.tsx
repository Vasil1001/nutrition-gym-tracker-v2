'use client'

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

const Navbar = () => {
  const { theme, setTheme } = useTheme()
  const pathname = usePathname()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const openTargetsModal = useTargetsModalStore((state) => state.openModal)

  if (AUTH_ROUTES.some((route) => pathname === route || pathname?.startsWith(`${route}/`))) {
    return null
  }

  const isAuthenticated = Boolean(user)

  const routes = isAuthenticated
    ? [
        {
          href: '/',
          label: 'Nutrition Tracking'
        }
      ]
    : [
        {
          href: '/login',
          label: 'Login'
        },
        {
          href: '/register',
          label: 'Register'
        }
      ]

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      console.error('Error logging out:', error)
    } else {
      clearUserClientState(queryClient)
      window.location.assign('/')
    }
  }

  return (
    <header className="pt-2">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-5">
        <div className="relative grid h-16 w-full grid-cols-2 items-center border-b border-black/10 pb-2 dark:border-white/[0.08] md:grid-cols-3">
          {/* Mobile Navigation + Brand */}
          <div className="col-span-1 flex items-center gap-2.5">
            <Sheet>
              <SheetTrigger aria-label="Open menu">
                <Menu className="h-5 w-5 text-foreground md:hidden" />
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px] bg-background sm:w-[360px]">
                <nav className="mt-6 flex flex-col gap-4">
                  {routes.map((route, i) => (
                    <Link
                      href={route.href}
                      key={i}
                      className="text-sm font-medium text-foreground hover:text-primary">
                      {route.label}
                    </Link>
                  ))}
                  {isAuthenticated && (
                    <>
                      <button
                        type="button"
                        onClick={openTargetsModal}
                        className="flex items-center gap-2 text-left text-sm font-medium text-foreground hover:text-primary">
                        <Target className="h-4 w-4 text-muted-foreground" />
                        Macro &amp; BMI Goals
                      </button>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="text-left text-sm font-medium text-muted-foreground hover:text-foreground">
                        Logout
                      </button>
                    </>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
            <Link href="/" className="flex items-center gap-2.5">
              <BrandMark showLabel={false} />
              <h1 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                Nutrition Tracker
              </h1>
            </Link>
          </div>

          {/* Desktop Navigation + Account Controls */}
          <div className="col-span-1 flex items-center justify-end md:col-span-2">
            <nav className="hidden justify-center space-x-2 md:flex">
              {routes.map((route, i) => (
                <Button asChild variant="ghost" key={i}>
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
            <div className="ml-2 flex items-center">
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Account menu"
                  className="rounded-lg p-1.5 transition-colors hover:bg-black/5 dark:hover:bg-white/[0.08]">
                  <User />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>
                    {user?.is_anonymous ? 'Guest Session' : 'My Account'}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {!isAuthenticated ? (
                    <>
                      <DropdownMenuItem asChild>
                        <Link className="cursor-pointer" href="/login">
                          Login
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link className="cursor-pointer" href="/register">
                          Register
                        </Link>
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem
                        className="cursor-pointer gap-2"
                        onClick={openTargetsModal}>
                        <Target className="h-4 w-4 text-muted-foreground" />
                        Macro &amp; BMI Goals
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="cursor-pointer" onClick={handleLogout}>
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
                className="ml-2 h-9 w-9 rounded-lg border border-black/10 bg-[#f4f4f5] hover:bg-black/5 dark:border-white/[0.08] dark:bg-[#1c1d24] dark:hover:bg-[#2a2c36]"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
                <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Toggle Theme</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar

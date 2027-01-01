'use client'

import Link from 'next/link'
import { Menu } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PixelTargetIcon } from '@/app/components/pixel-icons'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'

interface NavItem {
  readonly href: string
  readonly label: string
}

interface NavbarMobileSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  isAuthenticated: boolean
  appNavItems: ReadonlyArray<NavItem>
  guestAuthRoutes: ReadonlyArray<NavItem>
  isRouteActive: (href: string) => boolean
  onOpenTargets: () => void
  onLogout: () => void
}

export function NavbarMobileSheet({
  open,
  onOpenChange,
  isAuthenticated,
  appNavItems,
  guestAuthRoutes,
  isRouteActive,
  onOpenTargets,
  onLogout
}: NavbarMobileSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger
        aria-label="Open menu"
        className="flex items-center pr-2.5 text-foreground md:hidden">
        <Menu className="h-5 w-5" />
      </SheetTrigger>
      <SheetContent side="left" className="w-[280px] bg-background sm:w-[360px]">
        <nav className="mt-6 flex flex-col gap-3">
          {isAuthenticated && (
            <>
              {appNavItems.map((item) => {
                const active = isRouteActive(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => onOpenChange(false)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      active
                        ? 'bg-surface text-foreground'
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
                  onOpenChange(false)
                  onOpenTargets()
                }}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-foreground transition-colors hover:bg-accent/50">
                <PixelTargetIcon width={14} height={14} />
                Macro &amp; BMI Goals
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground">
                Logout
              </button>
            </>
          )}
          {guestAuthRoutes.map((route) => (
            <Link
              href={route.href}
              key={route.href}
              onClick={() => onOpenChange(false)}
              className="text-sm font-medium text-foreground hover:text-primary">
              {route.label}
            </Link>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  )
}

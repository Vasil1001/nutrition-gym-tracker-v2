'use client'

import { ArrowUpDown, Check, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

export interface SortMenuOption<T extends string> {
  value: T
  label: string
  description: string
  dotColor?: string
}

export function SortDropdown<T extends string>({
  ariaLabel,
  value,
  defaultValue,
  options,
  onChange
}: {
  ariaLabel: string
  value: T
  defaultValue: T
  options: SortMenuOption<T>[]
  onChange: (next: T) => void
}) {
  const active = options.find((opt) => opt.value === value) ?? options[0]
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          aria-label={ariaLabel}
          className="h-10 gap-1.5 rounded-xl border-0 bg-[#f4f4f5] px-3 text-xs font-medium text-foreground shadow-none transition-colors hover:bg-[#eaeaee] dark:bg-[#2e3039] dark:hover:bg-[#363944]">
          {active.dotColor ? (
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: active.dotColor }}
            />
          ) : (
            <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
          )}
          <span>{value === defaultValue ? 'Sort' : active.label}</span>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={6}
        className="max-h-[70vh] w-60 overflow-y-auto rounded-xl border border-black/10 bg-white p-1.5 shadow-xl dark:border-[#2e3039] dark:bg-[#19191f]">
        {options.map((option) => (
          <DropdownMenuItem
            key={option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              'flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 transition-colors focus:bg-[#f4f4f5] dark:focus:bg-[#2e3039]',
              value === option.value && 'bg-[#f4f4f5] dark:bg-[#2e3039]'
            )}>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                {option.dotColor ? (
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: option.dotColor }}
                  />
                ) : (
                  <ArrowUpDown className="h-3 w-3 shrink-0 text-muted-foreground" />
                )}
                <span>{option.label}</span>
              </div>
              <p className="text-[11px] leading-tight text-muted-foreground">
                {option.description}
              </p>
            </div>
            {value === option.value && <Check className="h-3.5 w-3.5 shrink-0 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

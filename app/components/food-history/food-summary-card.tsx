'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { Trash2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { FoodSummary } from '@/lib/types'
import { parseSummaryDate } from '@/lib/food-summary-utils'
import { cn } from '@/lib/utils'
import { PixelCarbIcon, PixelFlameIcon, PixelProteinIcon } from '@/app/components/pixel-icons'

interface FoodSummaryCardProps {
  summary: FoodSummary
  userTargets: {
    calories: number
    protein: number
    carbs: number
  }
  isSelected: boolean
  isJustSaved?: boolean
  onClick: () => void
  onDelete: (summaryId: string) => void
  onHoverChange?: (isHovering: boolean) => void
}

export default function FoodSummaryCard({
  summary,
  userTargets,
  isSelected,
  isJustSaved = false,
  onClick,
  onDelete,
  onHoverChange
}: FoodSummaryCardProps) {
  const isProteinTargetHit = userTargets.protein > 0 && summary.totalProtein >= userTargets.protein
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const calPct =
    userTargets.calories > 0
      ? Math.min(100, Math.round((summary.totalCalories / userTargets.calories) * 100))
      : 0
  const proRawPct =
    userTargets.protein > 0 ? Math.round((summary.totalProtein / userTargets.protein) * 100) : 0
  const proPct = Math.min(100, proRawPct)
  const carbPct =
    userTargets.carbs > 0
      ? Math.min(100, Math.round(((summary.totalCarbs || 0) / userTargets.carbs) * 100))
      : 0

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setShowDeleteDialog(true)
  }

  const handleConfirmDelete = () => {
    onDelete(summary.id)
    setShowDeleteDialog(false)
  }

  return (
    <>
      <Card
        className={cn(
          'group cursor-pointer overflow-hidden rounded-xl border-0 transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#eaeaee] active:scale-[0.985] motion-reduce:hover:translate-y-0 dark:hover:bg-[#343742]',
          isSelected
            ? 'ring-[2px] ring-inset ring-primary dark:bg-[#323540]'
            : isProteinTargetHit
              ? 'ring-[2px] ring-inset ring-emerald-500 dark:bg-[#323540] dark:ring-[#84E83B]'
              : 'ring-1 ring-inset ring-black/[0.08] dark:ring-white/[0.08]',
          isJustSaved && 'animate-history-card-arrive'
        )}
        onClick={onClick}
        onMouseEnter={() => onHoverChange?.(true)}
        onMouseLeave={() => onHoverChange?.(false)}
        onFocus={() => onHoverChange?.(true)}
        onBlur={() => onHoverChange?.(false)}>
        <CardContent className="flex flex-col gap-3 p-3.5">
          {/* Header: Date + HIT badge + quiet delete */}
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="truncate font-mono text-xs font-semibold tracking-tight text-foreground">
                {format(parseSummaryDate(summary.date), 'MMM dd, yyyy')}
              </span>
              {isProteinTargetHit && (
                <span className="shrink-0 rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-emerald-600 dark:text-[#84E83B]">
                  HIT
                </span>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 shrink-0 p-0 text-muted-foreground opacity-70 transition-opacity group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive"
              onClick={handleDeleteClick}>
              <Trash2 className="h-3.5 w-3.5" />
              <span className="sr-only">Delete</span>
            </Button>
          </div>

          {/* Inner Dark Telemetry Panel */}
          <div className="space-y-2.5 rounded-lg bg-white p-2.5 tabular-nums dark:bg-[#19191f]">
            {/* Calories */}
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-1 text-xs">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <PixelFlameIcon width={10} height={11} />
                  <span>Cal</span>
                </span>
                <span className="font-mono text-xs">
                  <span className="font-bold text-foreground">
                    {Math.round(summary.totalCalories).toLocaleString()}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    /{Math.round(userTargets.calories).toLocaleString()}
                  </span>
                </span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-[2px] bg-black/10 dark:bg-white/10">
                <div
                  className="h-full rounded-[2px] bg-[#FF9800] transition-all duration-300"
                  style={{ width: `${calPct}%` }}
                />
              </div>
            </div>

            {/* Protein */}
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-1 text-xs">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <PixelProteinIcon width={11} height={11} />
                  <span>Protein</span>
                </span>
                <span className="font-mono text-xs">
                  <span className="font-bold text-sky-600 dark:text-[#38BDF8]">
                    {Number(summary.totalProtein).toFixed(0)}g
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    /{Math.round(userTargets.protein)}g
                  </span>
                </span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-[2px] bg-black/10 dark:bg-white/10">
                <div
                  className="h-full rounded-[2px] bg-[#38BDF8] transition-all duration-300"
                  style={{ width: `${proPct}%` }}
                />
              </div>
            </div>

            {/* Carbs */}
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-1 text-xs">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <PixelCarbIcon width={11} height={11} />
                  <span>Carbs</span>
                </span>
                <span className="font-mono text-xs">
                  <span className="font-bold text-foreground">
                    {Math.round(summary.totalCarbs || 0)}g
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    /{Math.round(userTargets.carbs)}g
                  </span>
                </span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-[2px] bg-black/10 dark:bg-white/10">
                <div
                  className="h-full rounded-[2px] bg-emerald-500 transition-all duration-300 dark:bg-[#84E83B]"
                  style={{ width: `${carbPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Footer: Item count + protein % */}
          <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-muted-foreground">
            <span>
              {summary.foods.length} {summary.foods.length === 1 ? 'food' : 'foods'}
            </span>
            <span
              className={
                isProteinTargetHit
                  ? 'font-semibold text-emerald-600 dark:text-[#84E83B]'
                  : 'text-muted-foreground'
              }>
              {proRawPct}% protein
            </span>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="border-0 bg-[#f4f4f5] shadow-2xl dark:bg-[#2e3039] sm:max-w-[420px] sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle>Delete Food Summary</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this food summary from{' '}
              {format(parseSummaryDate(summary.date), 'MMMM dd, yyyy')}? You can undo this right after deleting.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

import { useState } from 'react'
import { format } from 'date-fns'
import { FoodSummary } from '@/lib/types'
import { useAuth } from '@/app/context/AuthContext'
import { useUserTargets } from '@/hooks/useUserTargets'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import FoodSummaryCard from './food-summary-card'
import SummaryModal from './summary-modal'
import { Trash2 } from 'lucide-react'

interface FoodHistoryCardsProps {
  summaries: FoodSummary[]
  onDeleteSummary: (summaryId: string) => void
  isLoading?: boolean
  highlightLatest?: boolean
}

export default function FoodHistoryCards({
  summaries,
  onDeleteSummary,
  isLoading = false,
  highlightLatest = false
}: FoodHistoryCardsProps) {
  const { session } = useAuth()
  const { targets } = useUserTargets(session)
  const [selectedSummary, setSelectedSummary] = useState<FoodSummary | null>(null)
  const [showAllSummaries, setShowAllSummaries] = useState(false)
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    open: boolean
    summaryId: string | null
  }>({
    open: false,
    summaryId: null
  })

  const userTargets = {
    calories: targets.calories.target,
    protein: targets.protein.target,
    carbs: targets.carbs.target
  }

  const displayedSummaries = summaries.slice(0, 6)
  const hasMoreSummaries = summaries.length > 6

  const isProteinTargetHit = (proteinAmount: number) => {
    return proteinAmount >= userTargets.protein
  }

  const handleDeleteClick = (summaryId: string) => {
    setDeleteConfirmation({ open: true, summaryId })
  }

  const handleConfirmDelete = () => {
    if (deleteConfirmation.summaryId) {
      onDeleteSummary(deleteConfirmation.summaryId)
    }
    setDeleteConfirmation({ open: false, summaryId: null })
  }

  return (
    <div className="mb-0 mt-6 pb-8">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-medium md:text-xl">Food History</h2>
          {hasMoreSummaries && (
            <Button
              variant="outline"
              onClick={() => setShowAllSummaries(true)}
              className="border-0 bg-[#f4f4f5] text-xs hover:bg-[#eaeaee] dark:bg-[#2e3039] dark:hover:bg-[#363944]">
              View All ({summaries.length})
            </Button>
          )}
        </div>
      </div>

      <div data-save-target="history-grid" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {isLoading
          ? Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="flex flex-col items-center gap-3 rounded-xl bg-[#f4f4f5] p-4 dark:bg-[#2e3039]">
                <div className="flex w-full items-center justify-between">
                  <div className="h-3.5 w-14 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
                  <div className="h-4 w-4 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
                </div>
                <div className="h-20 w-20 animate-pulse rounded-full border-[5px] border-black/10 dark:border-white/[0.08]" />
                <div className="flex flex-col items-center gap-1.5">
                  <div className="h-3.5 w-16 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
                  <div className="h-3 w-12 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
                </div>
              </div>
            ))
          : displayedSummaries.map((summary, index) => (
              <FoodSummaryCard
                key={summary.id}
                summary={summary}
                userTargets={userTargets}
                isSelected={summary.id === selectedSummary?.id}
                isJustSaved={highlightLatest && index === 0}
                onClick={() => setSelectedSummary(summary)}
                onDelete={onDeleteSummary}
              />
            ))}
      </div>

      <Dialog open={showAllSummaries} onOpenChange={setShowAllSummaries}>
        <DialogContent className="border-0 bg-[#f4f4f5] shadow-2xl dark:bg-[#2e3039] sm:max-w-3xl sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle>All Food History</DialogTitle>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto rounded-xl border border-black/10 bg-white dark:border-white/10 dark:bg-[#19191f]">
            <div className="divide-y divide-black/10 dark:divide-white/10">
              {summaries.map((summary) => (
                <div
                  key={summary.id}
                  className={`flex cursor-pointer items-center justify-between p-4 transition-colors hover:bg-black/[0.03] dark:hover:bg-[#2e3039]/70 ${
                    isProteinTargetHit(summary.totalProtein) ? 'bg-blue-500/10' : ''
                  }`}>
                  <div
                    className="grow"
                    onClick={() => {
                      setSelectedSummary(summary)
                      setShowAllSummaries(false)
                    }}>
                    <div className="flex items-center justify-between">
                      <div className="font-medium">
                        {format(new Date(summary.date), 'MMMM dd, yyyy')}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>{summary.totalCalories} calories</span>
                        <span
                          className={
                            isProteinTargetHit(summary.totalProtein)
                              ? 'font-semibold text-blue-500'
                              : ''
                          }>
                          {Number(summary.totalProtein).toFixed()}g protein
                        </span>
                        <span>{summary.totalCarbs}g carbs</span>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-2 h-8 w-8 p-0 hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => handleDeleteClick(summary.id)}>
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Delete</span>
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={deleteConfirmation.open}
        onOpenChange={(open) => setDeleteConfirmation({ ...deleteConfirmation, open })}>
        <DialogContent className="border-0 bg-[#f4f4f5] shadow-2xl dark:bg-[#2e3039] sm:max-w-[420px] sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle>Delete Food Summary</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this food summary? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmation({ open: false, summaryId: null })}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <SummaryModal
        selectedSummary={selectedSummary}
        userTargets={userTargets}
        setSelectedSummary={setSelectedSummary}
        summaries={summaries}
        onDeleteSummary={onDeleteSummary}
      />
    </div>
  )
}

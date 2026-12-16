'use client'

import { useEffect } from 'react'
import { DataTable } from './data-table'
import { AddWeightModal } from './components/add-weight-modal'
import { columns } from './columns'
import { useWeightsStore } from '@/store/useWeightsStore'

export default function Page() {
  const weights = useWeightsStore((state) => state.weights)
  const addWeight = useWeightsStore((state) => state.addWeight)

  useEffect(() => {
    void useWeightsStore.persist.rehydrate()
  }, [])

  return (
    <>
      <div className="mb-2 mt-6 text-3xl font-bold tracking-tighter">Weights Table</div>
      <AddWeightModal onAddWeight={addWeight} />
      <DataTable columns={columns} data={weights} />
    </>
  )
}

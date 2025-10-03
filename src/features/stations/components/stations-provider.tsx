import React, { useState } from 'react'
import useDialogState from '@/hooks/use-dialog-state'
import { type Station } from '../data/schema'

type DialogType = 'add' | 'edit' | 'delete'

type Ctx = {
  open: DialogType | null
  setOpen: (v: DialogType | null) => void
  currentRow: Station | null
  setCurrentRow: React.Dispatch<React.SetStateAction<Station | null>>
}

const Ctx = React.createContext<Ctx | null>(null)

export function StationsProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useDialogState<DialogType>(null)
  const [currentRow, setCurrentRow] = useState<Station | null>(null)
  return <Ctx value={{ open, setOpen, currentRow, setCurrentRow }}>{children}</Ctx>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useStations = () => {
  const ctx = React.useContext(Ctx)
  if (!ctx) throw new Error('useStations must be used within StationsProvider')
  return ctx
}


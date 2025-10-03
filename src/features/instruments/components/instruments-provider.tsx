import React, { useState } from 'react'
import useDialogState from '@/hooks/use-dialog-state'
import { type Instrument } from '../data/schema'

type DialogType = 'add' | 'edit' | 'delete'

type Ctx = {
  open: DialogType | null
  setOpen: (v: DialogType | null) => void
  currentRow: Instrument | null
  setCurrentRow: React.Dispatch<React.SetStateAction<Instrument | null>>
}

const Ctx = React.createContext<Ctx | null>(null)

export function InstrumentsProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useDialogState<DialogType>(null)
  const [currentRow, setCurrentRow] = useState<Instrument | null>(null)
  return <Ctx value={{ open, setOpen, currentRow, setCurrentRow }}>{children}</Ctx>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useInstruments = () => {
  const ctx = React.useContext(Ctx)
  if (!ctx) throw new Error('useInstruments must be used within InstrumentsProvider')
  return ctx
}


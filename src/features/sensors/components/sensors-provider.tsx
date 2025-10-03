import React, { useState } from 'react'
import useDialogState from '@/hooks/use-dialog-state'
import { type Sensor } from '../data/schema'

type DialogType = 'add' | 'edit' | 'delete'

type Ctx = {
  open: DialogType | null
  setOpen: (v: DialogType | null) => void
  currentRow: Sensor | null
  setCurrentRow: React.Dispatch<React.SetStateAction<Sensor | null>>
}

const Ctx = React.createContext<Ctx | null>(null)

export function SensorsProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useDialogState<DialogType>(null)
  const [currentRow, setCurrentRow] = useState<Sensor | null>(null)
  return <Ctx value={{ open, setOpen, currentRow, setCurrentRow }}>{children}</Ctx>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useSensors = () => {
  const ctx = React.useContext(Ctx)
  if (!ctx) throw new Error('useSensors must be used within SensorsProvider')
  return ctx
}


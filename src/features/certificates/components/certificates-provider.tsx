import React, { useState } from 'react'
import useDialogState from '@/hooks/use-dialog-state'
import { type SimpleCertificate } from '../data/schema'

type DialogType = 'add' | 'edit' | 'delete'

type Ctx = {
  open: DialogType | null
  setOpen: (v: DialogType | null) => void
  currentRow: SimpleCertificate | null
  setCurrentRow: React.Dispatch<React.SetStateAction<SimpleCertificate | null>>
}

const Ctx = React.createContext<Ctx | null>(null)

export function CertificatesProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useDialogState<DialogType>(null)
  const [currentRow, setCurrentRow] = useState<SimpleCertificate | null>(null)
  return <Ctx value={{ open, setOpen, currentRow, setCurrentRow }}>{children}</Ctx>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCertificates = () => {
  const ctx = React.useContext(Ctx)
  if (!ctx) throw new Error('useCertificates must be used within CertificatesProvider')
  return ctx
}


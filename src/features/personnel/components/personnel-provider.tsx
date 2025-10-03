import React, { useState } from 'react'
import useDialogState from '@/hooks/use-dialog-state'
import { type Personnel } from '../data/schema'

type PersonnelDialogType = 'add' | 'edit' | 'delete'

type PersonnelContextType = {
  open: PersonnelDialogType | null
  setOpen: (str: PersonnelDialogType | null) => void
  currentRow: Personnel | null
  setCurrentRow: React.Dispatch<React.SetStateAction<Personnel | null>>
}

const PersonnelContext = React.createContext<PersonnelContextType | null>(null)

export function PersonnelProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useDialogState<PersonnelDialogType>(null)
  const [currentRow, setCurrentRow] = useState<Personnel | null>(null)

  return (
    <PersonnelContext value={{ open, setOpen, currentRow, setCurrentRow }}>
      {children}
    </PersonnelContext>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const usePersonnel = () => {
  const ctx = React.useContext(PersonnelContext)
  if (!ctx) throw new Error('usePersonnel must be used within PersonnelProvider')
  return ctx
}


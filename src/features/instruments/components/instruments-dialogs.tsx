import { InstrumentsActionDialog } from './instruments-action-dialog'
import { InstrumentsDeleteDialog } from './instruments-delete-dialog'
import { useInstruments } from './instruments-provider'

export function InstrumentsDialogs({ onDone }: { onDone: () => void }) {
  const { open, setOpen, currentRow, setCurrentRow } = useInstruments()
  return (
    <>
      <InstrumentsActionDialog
        key='inst-add'
        open={open === 'add'}
        onOpenChange={(v) => (v ? setOpen('add') : setOpen(null))}
        onDone={onDone}
      />

      {currentRow && (
        <>
          <InstrumentsActionDialog
            key={`inst-edit-${currentRow.id}`}
            open={open === 'edit'}
            onOpenChange={(v) => {
              setOpen(v ? 'edit' : null)
              if (!v) setTimeout(() => setCurrentRow(null), 300)
            }}
            currentRow={currentRow}
            onDone={onDone}
          />

          <InstrumentsDeleteDialog
            key={`inst-delete-${currentRow.id}`}
            open={open === 'delete'}
            onOpenChange={(v) => {
              setOpen(v ? 'delete' : null)
              if (!v) setTimeout(() => setCurrentRow(null), 300)
            }}
            currentRow={currentRow}
            onDone={onDone}
          />
        </>
      )}
    </>
  )
}


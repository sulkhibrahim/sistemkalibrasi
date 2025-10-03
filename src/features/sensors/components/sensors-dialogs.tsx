import { SensorsActionDialog } from './sensors-action-dialog'
import { SensorsDeleteDialog } from './sensors-delete-dialog'
import { useSensors } from './sensors-provider'

export function SensorsDialogs({ onDone }: { onDone: () => void }) {
  const { open, setOpen, currentRow, setCurrentRow } = useSensors()
  return (
    <>
      <SensorsActionDialog key='s-add' open={open === 'add'} onOpenChange={(v) => (v ? setOpen('add') : setOpen(null))} onDone={onDone} />
      {currentRow && (
        <>
          <SensorsActionDialog
            key={`s-edit-${currentRow.id}`}
            open={open === 'edit'}
            onOpenChange={(v) => {
              setOpen(v ? 'edit' : null)
              if (!v) setTimeout(() => setCurrentRow(null), 300)
            }}
            currentRow={currentRow}
            onDone={onDone}
          />
          <SensorsDeleteDialog
            key={`s-del-${currentRow.id}`}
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


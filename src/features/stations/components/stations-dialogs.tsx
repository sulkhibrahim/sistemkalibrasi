import { StationsActionDialog } from './stations-action-dialog'
import { StationsDeleteDialog } from './stations-delete-dialog'
import { useStations } from './stations-provider'

export function StationsDialogs({ onDone }: { onDone: () => void }) {
  const { open, setOpen, currentRow, setCurrentRow } = useStations()
  return (
    <>
      <StationsActionDialog key='st-add' open={open === 'add'} onOpenChange={(v) => (v ? setOpen('add') : setOpen(null))} onDone={onDone} />
      {currentRow && (
        <>
          <StationsActionDialog
            key={`st-edit-${currentRow.id}`}
            open={open === 'edit'}
            onOpenChange={(v) => {
              setOpen(v ? 'edit' : null)
              if (!v) setTimeout(() => setCurrentRow(null), 300)
            }}
            currentRow={currentRow}
            onDone={onDone}
          />
          <StationsDeleteDialog
            key={`st-del-${currentRow.id}`}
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


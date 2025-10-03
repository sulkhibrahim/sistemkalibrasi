import { PersonnelActionDialog } from './personnel-action-dialog'
import { PersonnelDeleteDialog } from './personnel-delete-dialog'
import { usePersonnel } from './personnel-provider'

export function PersonnelDialogs({ onDone }: { onDone: () => void }) {
  const { open, setOpen, currentRow, setCurrentRow } = usePersonnel()
  return (
    <>
      <PersonnelActionDialog
        key='personnel-add'
        open={open === 'add'}
        onOpenChange={(v) => (v ? setOpen('add') : setOpen(null))}
        onDone={onDone}
      />

      {currentRow && (
        <>
          <PersonnelActionDialog
            key={`personnel-edit-${currentRow.id}`}
            open={open === 'edit'}
            onOpenChange={(v) => {
              setOpen(v ? 'edit' : null)
              if (!v) setTimeout(() => setCurrentRow(null), 300)
            }}
            currentRow={currentRow}
            onDone={onDone}
          />

          <PersonnelDeleteDialog
            key={`personnel-delete-${currentRow.id}`}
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

